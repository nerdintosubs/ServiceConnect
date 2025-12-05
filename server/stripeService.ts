import { getUncachableStripeClient } from './stripeClient';

/**
 * StripeService: Handles Stripe Connect marketplace payments
 * 
 * ServiceConnect is a marketplace where providers set dynamic custom prices.
 * We use Stripe Connect with Express accounts:
 * - Providers onboard via Express accounts to receive payments
 * - Customers pay via Checkout sessions with dynamic pricing (price_data)
 * - Platform takes 10% application fee from each transaction
 * 
 * Note: Using price_data (not pre-created prices) is correct for marketplaces
 * with dynamic per-booking pricing, unlike subscription SaaS with fixed tiers.
 */

const PLATFORM_FEE_PERCENT = 10;

export class StripeService {
  async createCustomer(email: string, userId: string, name?: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.customers.create({
      email,
      name,
      metadata: { userId },
    });
  }

  async createConnectAccount(userId: string, email: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.accounts.create({
      type: 'express',
      email,
      metadata: { userId },
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });
  }

  async createAccountLink(accountId: string, refreshUrl: string, returnUrl: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.accountLinks.create({
      account: accountId,
      refresh_url: refreshUrl,
      return_url: returnUrl,
      type: 'account_onboarding',
    });
  }

  async getAccountStatus(accountId: string) {
    const stripe = await getUncachableStripeClient();
    const account = await stripe.accounts.retrieve(accountId);
    return {
      chargesEnabled: account.charges_enabled,
      payoutsEnabled: account.payouts_enabled,
      detailsSubmitted: account.details_submitted,
    };
  }

  async createPaymentIntent(
    amount: number,
    customerId: string,
    providerId: string,
    providerStripeAccountId: string,
    bookingId: string,
    metadata?: Record<string, string>
  ) {
    const stripe = await getUncachableStripeClient();
    
    const platformFee = Math.round(amount * (PLATFORM_FEE_PERCENT / 100));
    
    return await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      customer: customerId,
      transfer_data: {
        destination: providerStripeAccountId,
      },
      application_fee_amount: platformFee,
      metadata: {
        bookingId,
        providerId,
        ...metadata,
      },
    });
  }

  async createCheckoutSession(
    customerId: string,
    bookingId: string,
    serviceTitle: string,
    amount: number,
    providerStripeAccountId: string,
    successUrl: string,
    cancelUrl: string
  ) {
    const stripe = await getUncachableStripeClient();
    
    const platformFee = Math.round(amount * (PLATFORM_FEE_PERCENT / 100));

    return await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: serviceTitle,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      payment_intent_data: {
        application_fee_amount: platformFee,
        transfer_data: {
          destination: providerStripeAccountId,
        },
        metadata: {
          bookingId,
        },
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        bookingId,
      },
    });
  }

  async createRefund(paymentIntentId: string, amount?: number) {
    const stripe = await getUncachableStripeClient();
    return await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount,
    });
  }

  async getPaymentIntent(paymentIntentId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.paymentIntents.retrieve(paymentIntentId);
  }

  async createLoginLink(accountId: string) {
    const stripe = await getUncachableStripeClient();
    return await stripe.accounts.createLoginLink(accountId);
  }
}

export const stripeService = new StripeService();
