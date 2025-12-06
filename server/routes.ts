import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertBookingSchema, 
  insertReviewSchema, 
  insertMessageSchema, 
  insertServiceSchema,
  insertEmergencyContactSchema,
  insertReportSchema,
  insertVerificationDocumentSchema,
} from "@shared/schema";
import { stripeService } from "./stripeService";
import { getStripePublishableKey } from "./stripeClient";

export async function registerRoutes(server: Server, app: Express): Promise<void> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        console.log(`[PROFILE] User not found: ${userId}`);
        return res.status(404).json({ message: "User not found" });
      }
      console.log(`[PROFILE] Fetched profile for user: ${userId}`);
      res.json(user);
    } catch (error) {
      console.error("[PROFILE] Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.patch("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName, phone, location, headline, bio, role } = req.body;
      
      console.log(`[PROFILE] Updating profile for user: ${userId}`, { role });
      
      const updatedUser = await storage.updateUser(userId, {
        firstName,
        lastName,
        phone,
        location,
        headline,
        bio,
        role,
      });
      
      console.log(`[PROFILE] Profile updated successfully for user: ${userId}`);
      res.json(updatedUser);
    } catch (error) {
      console.error("[PROFILE] Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Provider routes
  app.get("/api/providers", async (req, res) => {
    try {
      const { search, categories, priceMin, priceMax, verifiedOnly, location } = req.query;
      
      const providers = await storage.getProviders({
        search: search as string,
        categories: categories ? (categories as string).split(',') : undefined,
        priceMin: priceMin ? parseFloat(priceMin as string) : undefined,
        priceMax: priceMax ? parseFloat(priceMax as string) : undefined,
        verifiedOnly: verifiedOnly === 'true',
        location: location as string,
      });
      
      res.json(providers);
    } catch (error) {
      console.error("Error fetching providers:", error);
      res.status(500).json({ message: "Failed to fetch providers" });
    }
  });

  app.get("/api/providers/:id", async (req, res) => {
    try {
      const provider = await storage.getProviderWithDetails(req.params.id);
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      res.json(provider);
    } catch (error) {
      console.error("Error fetching provider:", error);
      res.status(500).json({ message: "Failed to fetch provider" });
    }
  });

  // Service routes
  app.get("/api/services", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const services = await storage.getServices(userId);
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get("/api/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const service = await storage.getService(req.params.id);
      
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      if (service.providerId !== userId) {
        return res.status(403).json({ message: "Not authorized to view this service" });
      }
      
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  app.post("/api/services", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertServiceSchema.safeParse({ ...req.body, providerId: userId });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid service data", errors: parsed.error.errors });
      }
      
      const service = await storage.createService(parsed.data);
      res.status(201).json(service);
    } catch (error) {
      console.error("Error creating service:", error);
      res.status(500).json({ message: "Failed to create service" });
    }
  });

  app.patch("/api/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      const service = await storage.updateService(req.params.id, req.body);
      res.json(service);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteService(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting service:", error);
      res.status(500).json({ message: "Failed to delete service" });
    }
  });

  // Booking routes
  app.get("/api/bookings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const status = req.query.status as string;
      const role = user?.role === 'provider' ? 'provider' : 'customer';
      
      const bookings = await storage.getBookings(userId, role, status);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/upcoming", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const role = user?.role === 'provider' ? 'provider' : 'customer';
      
      const bookings = await storage.getBookings(userId, role, 'upcoming');
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching upcoming bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      console.error("Error fetching booking:", error);
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  app.post("/api/bookings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log(`[BOOKING] Creating new booking for customer: ${userId}`, { serviceId: req.body.serviceId, providerId: req.body.providerId });
      
      const bookingData = {
        ...req.body,
        customerId: userId,
        status: 'pending',
      };
      
      const parsed = insertBookingSchema.safeParse(bookingData);
      if (!parsed.success) {
        console.log(`[BOOKING] Validation failed for user: ${userId}`, parsed.error.errors);
        return res.status(400).json({ message: "Invalid booking data", errors: parsed.error.errors });
      }
      
      const booking = await storage.createBooking(parsed.data);
      console.log(`[BOOKING] Booking created successfully: ${booking.id} for customer: ${userId}`);
      res.status(201).json(booking);
    } catch (error) {
      console.error("[BOOKING] Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.patch("/api/bookings/:id", isAuthenticated, async (req: any, res) => {
    try {
      console.log(`[BOOKING] Updating booking: ${req.params.id}`, req.body);
      const booking = await storage.updateBooking(req.params.id, req.body);
      console.log(`[BOOKING] Booking updated: ${req.params.id}, new status: ${booking?.status}`);
      res.json(booking);
    } catch (error) {
      console.error("[BOOKING] Error updating booking:", error);
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  // Review routes
  app.get("/api/reviews/:providerId", async (req, res) => {
    try {
      const reviews = await storage.getReviews(req.params.providerId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviewData = {
        ...req.body,
        reviewerId: userId,
      };
      
      const parsed = insertReviewSchema.safeParse(reviewData);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid review data", errors: parsed.error.errors });
      }
      
      const review = await storage.createReview(parsed.data);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Conversation routes
  app.get("/api/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post("/api/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { participantId } = req.body;
      
      console.log(`[CONVERSATION] Creating/getting conversation between users: ${userId} and ${participantId}`);
      
      const conversation = await storage.getOrCreateConversation(userId, participantId);
      console.log(`[CONVERSATION] Conversation ready: ${conversation.id}`);
      res.json(conversation);
    } catch (error) {
      console.error("[CONVERSATION] Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  // Message routes
  app.get("/api/conversations/:id/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessages(req.params.id);
      
      // Mark messages as read
      await storage.markMessagesAsRead(req.params.id, userId);
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/conversations/:id/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log(`[MESSAGE] New message from user: ${userId} in conversation: ${req.params.id}`);
      
      const messageData = {
        conversationId: req.params.id,
        senderId: userId,
        content: req.body.content,
      };
      
      const parsed = insertMessageSchema.safeParse(messageData);
      if (!parsed.success) {
        console.log(`[MESSAGE] Validation failed`, parsed.error.errors);
        return res.status(400).json({ message: "Invalid message data", errors: parsed.error.errors });
      }
      
      const message = await storage.createMessage(parsed.data);
      console.log(`[MESSAGE] Message created: ${message.id}`);
      res.status(201).json(message);
    } catch (error) {
      console.error("[MESSAGE] Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Favorite routes
  app.get("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorites = await storage.getFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.get("/api/favorites/check/:providerId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const isFavorited = await storage.isFavorited(userId, req.params.providerId);
      res.json(isFavorited);
    } catch (error) {
      console.error("Error checking favorite:", error);
      res.status(500).json({ message: "Failed to check favorite" });
    }
  });

  app.post("/api/favorites", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const favorite = await storage.addFavorite({
        customerId: userId,
        providerId: req.body.providerId,
      });
      res.status(201).json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  app.delete("/api/favorites/:providerId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.removeFavorite(userId, req.params.providerId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing favorite:", error);
      res.status(500).json({ message: "Failed to remove favorite" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const role = user?.role === 'provider' || user?.role === 'both' ? 'provider' : 'customer';
      
      const stats = await storage.getDashboardStats(userId, role);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Service categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getServiceCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Notification routes
  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const unreadOnly = req.query.unreadOnly === 'true';
      const notifications = await storage.getNotifications(userId, unreadOnly);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/unread-count", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      res.status(500).json({ message: "Failed to fetch unread count" });
    }
  });

  app.post("/api/notifications/:id/read", isAuthenticated, async (req: any, res) => {
    try {
      await storage.markNotificationRead(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking notification read:", error);
      res.status(500).json({ message: "Failed to mark notification read" });
    }
  });

  app.post("/api/notifications/read-all", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.markAllNotificationsRead(userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error marking all notifications read:", error);
      res.status(500).json({ message: "Failed to mark all notifications read" });
    }
  });

  // Provider earnings/analytics routes
  app.get("/api/earnings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const earnings = await storage.getProviderEarnings(userId);
      res.json(earnings);
    } catch (error) {
      console.error("Error fetching earnings:", error);
      res.status(500).json({ message: "Failed to fetch earnings" });
    }
  });

  app.get("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Emergency contact routes
  app.get("/api/emergency-contacts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contacts = await storage.getEmergencyContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
      res.status(500).json({ message: "Failed to fetch emergency contacts" });
    }
  });

  app.post("/api/emergency-contacts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertEmergencyContactSchema.safeParse({ ...req.body, userId });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid contact data", errors: parsed.error.errors });
      }
      
      const contact = await storage.createEmergencyContact(parsed.data);
      res.status(201).json(contact);
    } catch (error) {
      console.error("Error creating emergency contact:", error);
      res.status(500).json({ message: "Failed to create emergency contact" });
    }
  });

  app.patch("/api/emergency-contacts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const contact = await storage.updateEmergencyContact(req.params.id, req.body);
      res.json(contact);
    } catch (error) {
      console.error("Error updating emergency contact:", error);
      res.status(500).json({ message: "Failed to update emergency contact" });
    }
  });

  app.delete("/api/emergency-contacts/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteEmergencyContact(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting emergency contact:", error);
      res.status(500).json({ message: "Failed to delete emergency contact" });
    }
  });

  // Report routes
  app.post("/api/reports", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertReportSchema.safeParse({ ...req.body, reporterId: userId });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid report data", errors: parsed.error.errors });
      }
      
      const report = await storage.createReport(parsed.data);
      
      // Create notification for reported user
      await storage.createNotification({
        userId: req.body.reportedUserId,
        type: 'report',
        title: 'Account Report',
        message: 'A report has been filed regarding your account. Our team will review it.',
        data: { reportId: report.id },
      });
      
      res.status(201).json(report);
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  // Block user routes
  app.get("/api/blocked-users", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const blockedUsers = await storage.getBlockedUsers(userId);
      res.json(blockedUsers);
    } catch (error) {
      console.error("Error fetching blocked users:", error);
      res.status(500).json({ message: "Failed to fetch blocked users" });
    }
  });

  app.post("/api/block-user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const block = await storage.blockUser({
        blockerId: userId,
        blockedId: req.body.blockedId,
      });
      res.status(201).json(block);
    } catch (error) {
      console.error("Error blocking user:", error);
      res.status(500).json({ message: "Failed to block user" });
    }
  });

  app.delete("/api/unblock-user/:blockedId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.unblockUser(userId, req.params.blockedId);
      res.status(204).send();
    } catch (error) {
      console.error("Error unblocking user:", error);
      res.status(500).json({ message: "Failed to unblock user" });
    }
  });

  app.get("/api/is-blocked/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const isBlocked = await storage.isBlocked(currentUserId, req.params.userId);
      res.json({ isBlocked });
    } catch (error) {
      console.error("Error checking block status:", error);
      res.status(500).json({ message: "Failed to check block status" });
    }
  });

  // Verification document routes
  app.get("/api/verification-documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documents = await storage.getVerificationDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching verification documents:", error);
      res.status(500).json({ message: "Failed to fetch verification documents" });
    }
  });

  app.post("/api/verification-documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertVerificationDocumentSchema.safeParse({ ...req.body, userId });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid document data", errors: parsed.error.errors });
      }
      
      const document = await storage.createVerificationDocument(parsed.data);
      
      await storage.createNotification({
        userId,
        type: 'verification_submitted',
        title: 'Verification Submitted',
        message: 'Your verification documents have been submitted and are being reviewed.',
        data: { documentId: document.id },
      });
      
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating verification document:", error);
      res.status(500).json({ message: "Failed to create verification document" });
    }
  });

  // Stripe payment routes
  app.get("/api/stripe/publishable-key", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error getting publishable key:", error);
      res.status(500).json({ message: "Failed to get publishable key" });
    }
  });

  app.post("/api/stripe/create-customer", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log(`[STRIPE] Creating Stripe customer for user: ${userId}`);
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        console.log(`[STRIPE] User not found: ${userId}`);
        return res.status(404).json({ message: "User not found" });
      }

      if (user.stripeCustomerId) {
        console.log(`[STRIPE] User already has Stripe customer: ${userId}`);
        return res.json({ customerId: user.stripeCustomerId });
      }

      const customer = await stripeService.createCustomer(
        user.email || '',
        userId,
        `${user.firstName || ''} ${user.lastName || ''}`.trim()
      );

      await storage.updateUser(userId, { stripeCustomerId: customer.id });
      console.log(`[STRIPE] Stripe customer created: ${customer.id} for user: ${userId}`);
      
      res.json({ customerId: customer.id });
    } catch (error) {
      console.error("[STRIPE] Error creating Stripe customer:", error);
      res.status(500).json({ message: "Failed to create Stripe customer" });
    }
  });

  app.post("/api/stripe/create-connect-account", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log(`[STRIPE] Creating Connect account for user: ${userId}`);
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        console.log(`[STRIPE] User not found: ${userId}`);
        return res.status(404).json({ message: "User not found" });
      }

      if (user.stripeAccountId) {
        console.log(`[STRIPE] User already has Connect account: ${userId}`);
        const status = await stripeService.getAccountStatus(user.stripeAccountId);
        return res.json({ accountId: user.stripeAccountId, status });
      }

      const account = await stripeService.createConnectAccount(userId, user.email || '');
      
      await storage.updateUser(userId, { 
        stripeAccountId: account.id,
        stripeAccountStatus: 'pending'
      });
      
      console.log(`[STRIPE] Connect account created: ${account.id} for user: ${userId}`);
      res.json({ accountId: account.id });
    } catch (error) {
      console.error("[STRIPE] Error creating Connect account:", error);
      res.status(500).json({ message: "Failed to create Connect account" });
    }
  });

  app.post("/api/stripe/account-link", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.stripeAccountId) {
        return res.status(400).json({ message: "No Stripe account found" });
      }

      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      const accountLink = await stripeService.createAccountLink(
        user.stripeAccountId,
        `${baseUrl}/profile?tab=settings`,
        `${baseUrl}/profile?tab=settings&stripe=success`
      );
      
      res.json({ url: accountLink.url });
    } catch (error) {
      console.error("Error creating account link:", error);
      res.status(500).json({ message: "Failed to create account link" });
    }
  });

  app.get("/api/stripe/account-status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.stripeAccountId) {
        return res.json({ status: null });
      }

      const status = await stripeService.getAccountStatus(user.stripeAccountId);
      
      const accountStatus = status.chargesEnabled && status.payoutsEnabled ? 'active' : 'pending';
      if (user.stripeAccountStatus !== accountStatus) {
        await storage.updateUser(userId, { stripeAccountStatus: accountStatus });
      }
      
      res.json({ status, accountId: user.stripeAccountId });
    } catch (error) {
      console.error("Error getting account status:", error);
      res.status(500).json({ message: "Failed to get account status" });
    }
  });

  app.post("/api/stripe/create-checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { bookingId } = req.body;
      
      console.log(`[PAYMENT] Creating checkout for booking: ${bookingId} by customer: ${userId}`);
      
      const booking = await storage.getBooking(bookingId);
      if (!booking) {
        console.log(`[PAYMENT] Booking not found: ${bookingId}`);
        return res.status(404).json({ message: "Booking not found" });
      }

      const customer = await storage.getUser(userId);
      const provider = await storage.getUser(booking.providerId);
      
      if (!customer || !provider) {
        console.log(`[PAYMENT] User not found - customer: ${userId}, provider: ${booking.providerId}`);
        return res.status(404).json({ message: "User not found" });
      }

      if (!provider.stripeAccountId) {
        console.log(`[PAYMENT] Provider has no Stripe account: ${booking.providerId}`);
        return res.status(400).json({ message: "Provider has not set up payments" });
      }

      let customerId = customer.stripeCustomerId;
      if (!customerId) {
        console.log(`[PAYMENT] Creating Stripe customer for user: ${userId}`);
        const stripeCustomer = await stripeService.createCustomer(
          customer.email || '',
          userId,
          `${customer.firstName || ''} ${customer.lastName || ''}`.trim()
        );
        customerId = stripeCustomer.id;
        await storage.updateUser(userId, { stripeCustomerId: customerId });
      }

      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      const amount = Math.round(parseFloat(booking.totalPrice) * 100);
      
      console.log(`[PAYMENT] Creating Stripe checkout session for amount: ${amount} cents`);
      
      const session = await stripeService.createCheckoutSession(
        customerId,
        bookingId,
        booking.service?.title || 'Service Booking',
        amount,
        provider.stripeAccountId,
        `${baseUrl}/bookings?success=true&bookingId=${bookingId}`,
        `${baseUrl}/bookings?canceled=true&bookingId=${bookingId}`
      );

      const platformFee = (amount * 0.10).toFixed(2);
      const providerAmount = (amount * 0.90 / 100).toFixed(2);

      await storage.createPayment({
        bookingId,
        customerId: userId,
        providerId: booking.providerId,
        amount: booking.totalPrice,
        platformFee,
        providerAmount,
        status: 'pending',
        stripePaymentIntentId: session.payment_intent as string || null,
      });
      
      console.log(`[PAYMENT] Payment record created for booking: ${bookingId}, checkout URL generated`);
      res.json({ url: session.url });
    } catch (error) {
      console.error("[PAYMENT] Error creating checkout session:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.get("/api/stripe/dashboard-link", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.stripeAccountId) {
        return res.status(400).json({ message: "No Stripe account found" });
      }

      const loginLink = await stripeService.createLoginLink(user.stripeAccountId);
      res.json({ url: loginLink.url });
    } catch (error) {
      console.error("Error creating dashboard link:", error);
      res.status(500).json({ message: "Failed to create dashboard link" });
    }
  });

  app.get("/api/payments/:bookingId", isAuthenticated, async (req: any, res) => {
    try {
      const payment = await storage.getPaymentByBooking(req.params.bookingId);
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment:", error);
      res.status(500).json({ message: "Failed to fetch payment" });
    }
  });
}
