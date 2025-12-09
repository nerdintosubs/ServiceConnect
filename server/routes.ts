import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { isAdmin, getClientIp } from "./adminAuth";
import { sendOutreachEmail, personalizeTemplate } from "./sendgrid";
import { 
  insertBookingSchema, 
  insertReviewSchema, 
  insertMessageSchema, 
  insertServiceSchema,
  insertEmergencyContactSchema,
  insertReportSchema,
  insertVerificationDocumentSchema,
  insertCompanionApplicationSchema,
  insertLeadSchema,
  insertOutreachCampaignSchema,
  insertOutreachMessageSchema,
  insertDoNotContactSchema,
} from "@shared/schema";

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

  // Payment routes (without Stripe - payments handled offline)
  app.get("/api/payments/:bookingId", isAuthenticated, async (req: any, res) => {
    try {
      const payment = await storage.getPaymentByBooking(req.params.bookingId);
      res.json(payment);
    } catch (error) {
      console.error("Error fetching payment:", error);
      res.status(500).json({ message: "Failed to fetch payment" });
    }
  });

  // ============================================
  // ADMIN ROUTES
  // ============================================

  // Admin stats dashboard
  app.get("/api/admin/stats", isAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("[ADMIN] Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // Companion applications list
  app.get("/api/admin/applications", isAdmin, async (req: any, res) => {
    try {
      const { status } = req.query;
      const applications = await storage.getCompanionApplications(status as string);
      res.json(applications);
    } catch (error) {
      console.error("[ADMIN] Error fetching applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Get single application
  app.get("/api/admin/applications/:id", isAdmin, async (req: any, res) => {
    try {
      const application = await storage.getCompanionApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      res.json(application);
    } catch (error) {
      console.error("[ADMIN] Error fetching application:", error);
      res.status(500).json({ message: "Failed to fetch application" });
    }
  });

  // Approve companion application
  app.post("/api/admin/applications/:id/approve", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;
      const { notes } = req.body;

      const application = await storage.getCompanionApplication(id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Update application status
      const updated = await storage.updateCompanionApplication(id, {
        status: 'approved',
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNotes: notes,
      });

      // Update user to be verified provider
      await storage.updateUser(application.userId, {
        role: 'provider',
        isVerified: true,
      });

      // Create audit log
      await storage.createAuditLog({
        entity: 'companion_application',
        entityId: id,
        action: 'approve',
        performedBy: adminId,
        details: { notes, applicantId: application.userId },
        ipAddress: getClientIp(req),
      });

      // Send notification to applicant
      await storage.createNotification({
        userId: application.userId,
        type: 'application_approved',
        title: 'Application Approved',
        message: 'Congratulations! Your companion application has been approved. You can now create services and accept bookings.',
        data: { applicationId: id },
      });

      // Log email notification (would send actual email in production)
      console.log(`[EMAIL] Application approved for user ${application.userId}: Welcome to MeetMuse BLR!`);

      res.json(updated);
    } catch (error) {
      console.error("[ADMIN] Error approving application:", error);
      res.status(500).json({ message: "Failed to approve application" });
    }
  });

  // Reject companion application
  app.post("/api/admin/applications/:id/reject", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;
      const { reason, notes } = req.body;

      const application = await storage.getCompanionApplication(id);
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      // Update application status
      const updated = await storage.updateCompanionApplication(id, {
        status: 'rejected',
        reviewedBy: adminId,
        reviewedAt: new Date(),
        reviewNotes: `${reason ? `Reason: ${reason}. ` : ''}${notes || ''}`.trim() || null,
      });

      // Create audit log
      await storage.createAuditLog({
        entity: 'companion_application',
        entityId: id,
        action: 'reject',
        performedBy: adminId,
        details: { reason, notes, applicantId: application.userId },
        ipAddress: getClientIp(req),
      });

      // Send notification to applicant
      await storage.createNotification({
        userId: application.userId,
        type: 'application_rejected',
        title: 'Application Update',
        message: `Your companion application has been reviewed. ${reason ? `Reason: ${reason}` : 'Please contact support for more details.'}`,
        data: { applicationId: id, reason },
      });

      // Log email notification
      console.log(`[EMAIL] Application rejected for user ${application.userId}: ${reason || 'No reason provided'}`);

      res.json(updated);
    } catch (error) {
      console.error("[ADMIN] Error rejecting application:", error);
      res.status(500).json({ message: "Failed to reject application" });
    }
  });

  // Get all users (admin)
  app.get("/api/admin/users", isAdmin, async (req: any, res) => {
    try {
      const { role, isVerified, search } = req.query;
      const users = await storage.getAllUsers({
        role: role as string,
        isVerified: isVerified === 'true' ? true : isVerified === 'false' ? false : undefined,
        search: search as string,
      });
      res.json(users);
    } catch (error) {
      console.error("[ADMIN] Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Update user (admin)
  app.patch("/api/admin/users/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;
      const updates = req.body;

      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create audit log
      await storage.createAuditLog({
        entity: 'user',
        entityId: id,
        action: 'update',
        performedBy: adminId,
        details: { updates },
        ipAddress: getClientIp(req),
      });

      res.json(user);
    } catch (error) {
      console.error("[ADMIN] Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Toggle user verification (admin)
  app.post("/api/admin/users/:id/verify", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;
      const { isVerified } = req.body;

      const user = await storage.updateUser(id, { isVerified });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Create audit log
      await storage.createAuditLog({
        entity: 'user',
        entityId: id,
        action: isVerified ? 'verify' : 'unverify',
        performedBy: adminId,
        details: { isVerified },
        ipAddress: getClientIp(req),
      });

      // Notify user
      await storage.createNotification({
        userId: id,
        type: isVerified ? 'verified' : 'unverified',
        title: isVerified ? 'Profile Verified' : 'Verification Removed',
        message: isVerified 
          ? 'Your profile has been verified. Clients can now see your verified badge.'
          : 'Your verification status has been updated. Please contact support for more information.',
        data: { isVerified },
      });

      res.json(user);
    } catch (error) {
      console.error("[ADMIN] Error updating verification:", error);
      res.status(500).json({ message: "Failed to update verification status" });
    }
  });

  // Get audit logs (admin)
  app.get("/api/admin/audit-logs", isAdmin, async (req: any, res) => {
    try {
      const { entity, performedBy, limit } = req.query;
      const logs = await storage.getAuditLogs({
        entity: entity as string,
        performedBy: performedBy as string,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(logs);
    } catch (error) {
      console.error("[ADMIN] Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // Submit companion application (user-facing)
  app.post("/api/companion-application", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if user already has a pending application
      const existingApp = await storage.getUserApplication(userId);
      if (existingApp && existingApp.status === 'pending') {
        return res.status(400).json({ message: "You already have a pending application" });
      }

      const parsed = insertCompanionApplicationSchema.safeParse({
        ...req.body,
        userId,
      });

      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid application data", errors: parsed.error.errors });
      }

      const application = await storage.createCompanionApplication(parsed.data);

      // Log application submission
      console.log(`[APPLICATION] New companion application from user ${userId}`);

      // Notify user
      await storage.createNotification({
        userId,
        type: 'application_submitted',
        title: 'Application Received',
        message: 'Thank you for applying to become a companion. We will review your application and get back to you soon.',
        data: { applicationId: application.id },
      });

      res.status(201).json(application);
    } catch (error) {
      console.error("[APPLICATION] Error submitting application:", error);
      res.status(500).json({ message: "Failed to submit application" });
    }
  });

  // Get user's own application status
  app.get("/api/companion-application", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const application = await storage.getUserApplication(userId);
      res.json(application || null);
    } catch (error) {
      console.error("[APPLICATION] Error fetching application:", error);
      res.status(500).json({ message: "Failed to fetch application" });
    }
  });

  // ============================================
  // OUTREACH ROUTES (Admin Only)
  // ============================================

  // Get outreach stats
  app.get("/api/admin/outreach/stats", isAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getOutreachStats();
      res.json(stats);
    } catch (error) {
      console.error("[ADMIN] Error fetching outreach stats:", error);
      res.status(500).json({ message: "Failed to fetch outreach stats" });
    }
  });

  // Lead routes
  app.get("/api/admin/leads", isAdmin, async (req: any, res) => {
    try {
      const { status, source, search } = req.query;
      const leads = await storage.getLeads({
        status: status as string,
        source: source as string,
        search: search as string,
      });
      res.json(leads);
    } catch (error) {
      console.error("[ADMIN] Error fetching leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.post("/api/admin/leads", isAdmin, async (req: any, res) => {
    try {
      const adminId = req.adminUser.id;
      const parsed = insertLeadSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid lead data", errors: parsed.error.errors });
      }

      // Check if on do-not-contact list
      const isBlocked = await storage.isOnDoNotContactList(parsed.data.email || undefined, parsed.data.phone || undefined);
      if (isBlocked) {
        return res.status(400).json({ message: "Contact is on do-not-contact list" });
      }

      const lead = await storage.createLead(parsed.data);

      await storage.createAuditLog({
        entity: 'lead',
        entityId: lead.id,
        action: 'create',
        performedBy: adminId,
        details: { name: lead.name, email: lead.email },
        ipAddress: getClientIp(req),
      });

      res.status(201).json(lead);
    } catch (error) {
      console.error("[ADMIN] Error creating lead:", error);
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  app.get("/api/admin/leads/:id", isAdmin, async (req: any, res) => {
    try {
      const lead = await storage.getLead(req.params.id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      res.json(lead);
    } catch (error) {
      console.error("[ADMIN] Error fetching lead:", error);
      res.status(500).json({ message: "Failed to fetch lead" });
    }
  });

  app.patch("/api/admin/leads/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;

      const lead = await storage.updateLead(id, req.body);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }

      await storage.createAuditLog({
        entity: 'lead',
        entityId: id,
        action: 'update',
        performedBy: adminId,
        details: { updates: req.body },
        ipAddress: getClientIp(req),
      });

      res.json(lead);
    } catch (error) {
      console.error("[ADMIN] Error updating lead:", error);
      res.status(500).json({ message: "Failed to update lead" });
    }
  });

  app.delete("/api/admin/leads/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;

      const lead = await storage.getLead(id);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }

      await storage.deleteLead(id);

      await storage.createAuditLog({
        entity: 'lead',
        entityId: id,
        action: 'delete',
        performedBy: adminId,
        details: { name: lead.name, email: lead.email },
        ipAddress: getClientIp(req),
      });

      res.status(204).send();
    } catch (error) {
      console.error("[ADMIN] Error deleting lead:", error);
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // Bulk import leads from CSV
  app.post("/api/admin/leads/import", isAdmin, async (req: any, res) => {
    try {
      const adminId = req.adminUser.id;
      const { leads: leadsData } = req.body;

      if (!Array.isArray(leadsData) || leadsData.length === 0) {
        return res.status(400).json({ message: "No leads data provided" });
      }

      const validLeads = [];
      const errors = [];
      const doNotContactList = await storage.getDoNotContactList();
      const blockedEmails = new Set(doNotContactList.filter(d => d.email).map(d => d.email!.toLowerCase()));
      const blockedPhones = new Set(doNotContactList.filter(d => d.phone).map(d => d.phone));

      for (let i = 0; i < leadsData.length; i++) {
        const parsed = insertLeadSchema.safeParse(leadsData[i]);
        if (!parsed.success) {
          errors.push({ row: i + 1, errors: parsed.error.errors });
          continue;
        }

        // Check do-not-contact list
        if (parsed.data.email && blockedEmails.has(parsed.data.email.toLowerCase())) {
          errors.push({ row: i + 1, message: "Email on do-not-contact list" });
          continue;
        }
        if (parsed.data.phone && blockedPhones.has(parsed.data.phone)) {
          errors.push({ row: i + 1, message: "Phone on do-not-contact list" });
          continue;
        }

        validLeads.push(parsed.data);
      }

      const createdLeads = await storage.bulkCreateLeads(validLeads);

      await storage.createAuditLog({
        entity: 'lead',
        entityId: 'bulk_import',
        action: 'bulk_create',
        performedBy: adminId,
        details: { imported: createdLeads.length, failed: errors.length },
        ipAddress: getClientIp(req),
      });

      res.status(201).json({
        imported: createdLeads.length,
        failed: errors.length,
        errors: errors.slice(0, 10), // Return first 10 errors
        leads: createdLeads,
      });
    } catch (error) {
      console.error("[ADMIN] Error importing leads:", error);
      res.status(500).json({ message: "Failed to import leads" });
    }
  });

  // Campaign routes
  app.get("/api/admin/campaigns", isAdmin, async (req: any, res) => {
    try {
      const { status, channel } = req.query;
      const campaigns = await storage.getCampaigns({
        status: status as string,
        channel: channel as string,
      });
      res.json(campaigns);
    } catch (error) {
      console.error("[ADMIN] Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.post("/api/admin/campaigns", isAdmin, async (req: any, res) => {
    try {
      const adminId = req.adminUser.id;
      const parsed = insertOutreachCampaignSchema.safeParse({
        ...req.body,
        createdBy: adminId,
      });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid campaign data", errors: parsed.error.errors });
      }

      const campaign = await storage.createCampaign(parsed.data);

      await storage.createAuditLog({
        entity: 'outreach_campaign',
        entityId: campaign.id,
        action: 'create',
        performedBy: adminId,
        details: { name: campaign.name, channel: campaign.channel },
        ipAddress: getClientIp(req),
      });

      res.status(201).json(campaign);
    } catch (error) {
      console.error("[ADMIN] Error creating campaign:", error);
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  app.get("/api/admin/campaigns/:id", isAdmin, async (req: any, res) => {
    try {
      const campaign = await storage.getCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      const stats = await storage.getCampaignStats(campaign.id);
      res.json({ ...campaign, stats });
    } catch (error) {
      console.error("[ADMIN] Error fetching campaign:", error);
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  app.patch("/api/admin/campaigns/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;

      const campaign = await storage.updateCampaign(id, req.body);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      await storage.createAuditLog({
        entity: 'outreach_campaign',
        entityId: id,
        action: 'update',
        performedBy: adminId,
        details: { updates: req.body },
        ipAddress: getClientIp(req),
      });

      res.json(campaign);
    } catch (error) {
      console.error("[ADMIN] Error updating campaign:", error);
      res.status(500).json({ message: "Failed to update campaign" });
    }
  });

  app.delete("/api/admin/campaigns/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;

      const campaign = await storage.getCampaign(id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      await storage.deleteCampaign(id);

      await storage.createAuditLog({
        entity: 'outreach_campaign',
        entityId: id,
        action: 'delete',
        performedBy: adminId,
        details: { name: campaign.name },
        ipAddress: getClientIp(req),
      });

      res.status(204).send();
    } catch (error) {
      console.error("[ADMIN] Error deleting campaign:", error);
      res.status(500).json({ message: "Failed to delete campaign" });
    }
  });

  // Trigger campaign send
  app.post("/api/admin/campaigns/:id/send", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;
      const { leadIds } = req.body;

      const campaign = await storage.getCampaign(id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      if (!Array.isArray(leadIds) || leadIds.length === 0) {
        return res.status(400).json({ message: "No leads specified for campaign" });
      }

      // Create outreach messages for each lead and send emails
      const messages = [];
      const emailResults = { sent: 0, failed: 0, skipped: 0 };

      for (const leadId of leadIds) {
        const lead = await storage.getLead(leadId);
        if (!lead) continue;

        // Check do-not-contact list
        const isBlocked = await storage.isOnDoNotContactList(lead.email || undefined, lead.phone || undefined);
        if (isBlocked) {
          emailResults.skipped++;
          continue;
        }

        // Skip if email channel but no email
        if (campaign.channel === 'email' && !lead.email) {
          emailResults.skipped++;
          continue;
        }

        // Personalize the message template
        const personalizedContent = personalizeTemplate(campaign.messageTemplate, {
          name: lead.name,
          niche: lead.niche,
          followerCount: lead.followerCount,
          instagramHandle: lead.instagramHandle,
        });

        // Create the message record
        const message = await storage.createOutreachMessage({
          campaignId: id,
          leadId,
          channel: campaign.channel,
          content: campaign.messageTemplate,
          personalizedContent,
        });

        // Send the email if channel is email
        if (campaign.channel === 'email' && lead.email) {
          try {
            const result = await sendOutreachEmail({
              to: lead.email,
              subject: `Exclusive Opportunity: Join MeetMuse BLR`,
              htmlContent: personalizedContent,
            });

            if (result.success) {
              // Update message with sent status
              await storage.updateOutreachMessage(message.id, {
                sentAt: new Date(),
                externalMessageId: result.messageId,
              });

              // Create sent event
              await storage.createOutreachEvent({
                messageId: message.id,
                eventType: 'sent',
                eventData: { messageId: result.messageId },
              });

              emailResults.sent++;
            } else {
              // Update message with error
              await storage.updateOutreachMessage(message.id, {
                errorMessage: result.error,
              });
              emailResults.failed++;
            }
          } catch (emailError: any) {
            console.error(`[OUTREACH] Email send error for ${lead.email}:`, emailError);
            await storage.updateOutreachMessage(message.id, {
              errorMessage: emailError.message,
            });
            emailResults.failed++;
          }
        } else {
          // For non-email channels, just log (WhatsApp requires separate integration)
          console.log(`[OUTREACH] ${campaign.channel} message queued for lead ${leadId}`);
          await storage.updateOutreachMessage(message.id, { sentAt: new Date() });
          emailResults.sent++;
        }

        messages.push(message);

        // Update lead status
        if (lead.status === 'new') {
          await storage.updateLead(leadId, { 
            status: 'contacted',
            lastContactedAt: new Date(),
          });
        }
      }

      // Update campaign status and counts
      await storage.updateCampaign(id, { 
        status: campaign.status === 'draft' ? 'active' : campaign.status,
        sentCount: (campaign.sentCount || 0) + emailResults.sent,
      });

      await storage.createAuditLog({
        entity: 'outreach_campaign',
        entityId: id,
        action: 'send',
        performedBy: adminId,
        details: { 
          messageCount: messages.length, 
          leadCount: leadIds.length,
          emailsSent: emailResults.sent,
          emailsFailed: emailResults.failed,
          emailsSkipped: emailResults.skipped,
        },
        ipAddress: getClientIp(req),
      });

      console.log(`[OUTREACH] Campaign ${id}: sent=${emailResults.sent}, failed=${emailResults.failed}, skipped=${emailResults.skipped}`);

      res.json({
        success: true,
        messagesSent: emailResults.sent,
        messagesFailed: emailResults.failed,
        messagesSkipped: emailResults.skipped,
      });
    } catch (error) {
      console.error("[ADMIN] Error sending campaign:", error);
      res.status(500).json({ message: "Failed to send campaign" });
    }
  });

  // Do not contact list routes
  app.get("/api/admin/do-not-contact", isAdmin, async (req: any, res) => {
    try {
      const list = await storage.getDoNotContactList();
      res.json(list);
    } catch (error) {
      console.error("[ADMIN] Error fetching do-not-contact list:", error);
      res.status(500).json({ message: "Failed to fetch do-not-contact list" });
    }
  });

  app.post("/api/admin/do-not-contact", isAdmin, async (req: any, res) => {
    try {
      const adminId = req.adminUser.id;
      const parsed = insertDoNotContactSchema.safeParse({
        ...req.body,
        addedBy: adminId,
      });
      
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid data", errors: parsed.error.errors });
      }

      const entry = await storage.addToDoNotContact(parsed.data);

      // If there's a corresponding lead, update its status
      const leads = await storage.searchLeads(parsed.data.email || parsed.data.phone || '');
      for (const lead of leads) {
        if ((parsed.data.email && lead.email === parsed.data.email) || 
            (parsed.data.phone && lead.phone === parsed.data.phone)) {
          await storage.updateLead(lead.id, { status: 'do_not_contact' });
        }
      }

      await storage.createAuditLog({
        entity: 'do_not_contact',
        entityId: entry.id,
        action: 'create',
        performedBy: adminId,
        details: { email: parsed.data.email, phone: parsed.data.phone, reason: parsed.data.reason },
        ipAddress: getClientIp(req),
      });

      res.status(201).json(entry);
    } catch (error) {
      console.error("[ADMIN] Error adding to do-not-contact list:", error);
      res.status(500).json({ message: "Failed to add to do-not-contact list" });
    }
  });

  app.delete("/api/admin/do-not-contact/:id", isAdmin, async (req: any, res) => {
    try {
      const { id } = req.params;
      const adminId = req.adminUser.id;

      await storage.removeFromDoNotContact(id);

      await storage.createAuditLog({
        entity: 'do_not_contact',
        entityId: id,
        action: 'delete',
        performedBy: adminId,
        details: {},
        ipAddress: getClientIp(req),
      });

      res.status(204).send();
    } catch (error) {
      console.error("[ADMIN] Error removing from do-not-contact list:", error);
      res.status(500).json({ message: "Failed to remove from do-not-contact list" });
    }
  });
}
