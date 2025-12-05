import { getStripeSync, getUncachableStripeClient } from './stripeClient';
import { storage } from './storage';

/**
 * Webhook handlers for Stripe events
 * 
 * Uses stripe-replit-sync for automatic data sync, plus custom handlers
 * for marketplace-specific events like payment completion and transfers.
 */
export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string, uuid: string): Promise<void> {
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        'STRIPE WEBHOOK ERROR: Payload must be a Buffer. ' +
        'Received type: ' + typeof payload + '. ' +
        'This usually means express.json() parsed the body before reaching this handler. ' +
        'FIX: Ensure webhook route is registered BEFORE app.use(express.json()).'
      );
    }

    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature, uuid);

    const stripe = await getUncachableStripeClient();
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      await getWebhookSecret(uuid)
    );

    await WebhookHandlers.handleStripeEvent(event);
  }

  static async handleStripeEvent(event: any): Promise<void> {
    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await WebhookHandlers.handleCheckoutComplete(event.data.object);
          break;
        case 'payment_intent.succeeded':
          await WebhookHandlers.handlePaymentSuccess(event.data.object);
          break;
        case 'payment_intent.payment_failed':
          await WebhookHandlers.handlePaymentFailed(event.data.object);
          break;
        case 'account.updated':
          await WebhookHandlers.handleAccountUpdate(event.data.object);
          break;
      }
    } catch (error) {
      console.error('Error handling Stripe event:', event.type, error);
    }
  }

  static async handleCheckoutComplete(session: any): Promise<void> {
    const bookingId = session.metadata?.bookingId;
    if (!bookingId) return;

    await storage.updatePaymentByBooking(bookingId, {
      status: 'succeeded',
      stripePaymentIntentId: session.payment_intent,
    });

    await storage.updateBooking(bookingId, { status: 'confirmed' });

    const booking = await storage.getBooking(bookingId);
    if (booking) {
      await storage.createNotification({
        userId: booking.providerId,
        type: 'payment_received',
        title: 'Payment Received',
        message: `Payment of $${booking.totalPrice} received for your booking`,
        data: { bookingId },
      });

      await storage.createNotification({
        userId: booking.customerId,
        type: 'payment_confirmed',
        title: 'Payment Confirmed',
        message: 'Your payment has been processed successfully',
        data: { bookingId },
      });
    }
  }

  static async handlePaymentSuccess(paymentIntent: any): Promise<void> {
    const bookingId = paymentIntent.metadata?.bookingId;
    if (!bookingId) return;

    await storage.updatePaymentByBooking(bookingId, {
      status: 'succeeded',
      stripePaymentIntentId: paymentIntent.id,
    });
  }

  static async handlePaymentFailed(paymentIntent: any): Promise<void> {
    const bookingId = paymentIntent.metadata?.bookingId;
    if (!bookingId) return;

    await storage.updatePaymentByBooking(bookingId, {
      status: 'failed',
      stripePaymentIntentId: paymentIntent.id,
    });

    const booking = await storage.getBooking(bookingId);
    if (booking) {
      await storage.createNotification({
        userId: booking.customerId,
        type: 'payment_failed',
        title: 'Payment Failed',
        message: 'Your payment could not be processed. Please try again.',
        data: { bookingId },
      });
    }
  }

  static async handleAccountUpdate(account: any): Promise<void> {
    const userId = account.metadata?.userId;
    if (!userId) return;

    const status = account.charges_enabled && account.payouts_enabled ? 'active' : 'pending';
    await storage.updateUser(userId, { stripeAccountStatus: status });
  }
}

async function getWebhookSecret(uuid: string): Promise<string> {
  const sync = await getStripeSync();
  const webhook = await sync.getManagedWebhook(uuid);
  return webhook?.secret || '';
}
