import {
  users,
  services,
  bookings,
  reviews,
  conversations,
  messages,
  favorites,
  portfolioImages,
  availability,
  serviceCategories,
  payments,
  transactions,
  notifications,
  verificationDocuments,
  emergencyContacts,
  reports,
  userBlocks,
  companionApplications,
  auditLogs,
  leads,
  outreachCampaigns,
  outreachMessages,
  outreachEvents,
  doNotContact,
  type User,
  type UpsertUser,
  type Service,
  type InsertService,
  type Booking,
  type InsertBooking,
  type Review,
  type InsertReview,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type Favorite,
  type InsertFavorite,
  type PortfolioImage,
  type InsertPortfolioImage,
  type Availability,
  type InsertAvailability,
  type ServiceCategory,
  type InsertServiceCategory,
  type Payment,
  type InsertPayment,
  type Transaction,
  type InsertTransaction,
  type Notification,
  type InsertNotification,
  type VerificationDocument,
  type InsertVerificationDocument,
  type EmergencyContact,
  type InsertEmergencyContact,
  type Report,
  type InsertReport,
  type UserBlock,
  type InsertUserBlock,
  type CompanionApplication,
  type InsertCompanionApplication,
  type AuditLog,
  type InsertAuditLog,
  type Lead,
  type InsertLead,
  type OutreachCampaign,
  type InsertOutreachCampaign,
  type OutreachMessage,
  type InsertOutreachMessage,
  type OutreachEvent,
  type InsertOutreachEvent,
  type DoNotContact,
  type InsertDoNotContact,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, sql, gte, lte, ilike, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<User | undefined>;
  getProviders(filters?: {
    search?: string;
    categories?: string[];
    priceMin?: number;
    priceMax?: number;
    verifiedOnly?: boolean;
    location?: string;
  }): Promise<(User & { averageRating?: number; reviewCount?: number; startingPrice?: string })[]>;
  getProviderWithDetails(id: string): Promise<User & {
    services?: Service[];
    reviews?: (Review & { reviewer?: User })[];
    portfolioImages?: PortfolioImage[];
    averageRating?: number;
    reviewCount?: number;
  } | undefined>;

  // Service operations
  getServices(providerId: string): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, data: Partial<Service>): Promise<Service | undefined>;
  deleteService(id: string): Promise<void>;

  // Service Categories
  getServiceCategories(): Promise<ServiceCategory[]>;
  createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory>;

  // Booking operations
  getBookings(userId: string, role: 'customer' | 'provider', status?: string): Promise<(Booking & {
    customer?: User;
    provider?: User;
    service?: Service;
  })[]>;
  getBooking(id: string): Promise<Booking & {
    customer?: User;
    provider?: User;
    service?: Service;
  } | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, data: Partial<Booking>): Promise<Booking | undefined>;

  // Review operations
  getReviews(providerId: string): Promise<(Review & { reviewer?: User })[]>;
  createReview(review: InsertReview): Promise<Review>;
  getReviewByBooking(bookingId: string): Promise<Review | undefined>;

  // Conversation operations
  getConversations(userId: string): Promise<(Conversation & {
    otherUser?: User;
    lastMessage?: Message;
    unreadCount?: number;
  })[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  getOrCreateConversation(userId1: string, userId2: string): Promise<Conversation>;
  
  // Message operations
  getMessages(conversationId: string): Promise<(Message & { sender?: User })[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;

  // Favorite operations
  getFavorites(customerId: string): Promise<(Favorite & { provider?: User })[]>;
  isFavorited(customerId: string, providerId: string): Promise<boolean>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(customerId: string, providerId: string): Promise<void>;

  // Portfolio operations
  getPortfolioImages(providerId: string): Promise<PortfolioImage[]>;
  addPortfolioImage(image: InsertPortfolioImage): Promise<PortfolioImage>;
  removePortfolioImage(id: string): Promise<void>;

  // Availability operations
  getAvailability(providerId: string): Promise<Availability[]>;
  setAvailability(availability: InsertAvailability): Promise<Availability>;
  removeAvailability(id: string): Promise<void>;

  // Dashboard stats
  getDashboardStats(userId: string, role: 'customer' | 'provider'): Promise<{
    upcomingBookings: number;
    totalEarnings?: string;
    averageRating?: number;
    responseTime?: string;
    completedBookings?: number;
  }>;

  // Payment operations
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentByBooking(bookingId: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, data: Partial<Payment>): Promise<Payment | undefined>;
  updatePaymentByBooking(bookingId: string, data: Partial<Payment>): Promise<Payment | undefined>;
  getProviderEarnings(providerId: string): Promise<{ total: string; pending: string; transactions: Transaction[] }>;

  // Transaction operations
  getTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Notification operations
  getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<void>;
  markAllNotificationsRead(userId: string): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;

  // Verification document operations
  getVerificationDocuments(userId: string): Promise<VerificationDocument[]>;
  createVerificationDocument(doc: InsertVerificationDocument): Promise<VerificationDocument>;
  updateVerificationDocument(id: string, data: Partial<VerificationDocument>): Promise<VerificationDocument | undefined>;
  getPendingVerifications(): Promise<(VerificationDocument & { user?: User })[]>;

  // Emergency contact operations
  getEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  updateEmergencyContact(id: string, data: Partial<EmergencyContact>): Promise<EmergencyContact | undefined>;
  deleteEmergencyContact(id: string): Promise<void>;

  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getReports(status?: string): Promise<(Report & { reporter?: User; reportedUser?: User })[]>;
  updateReport(id: string, data: Partial<Report>): Promise<Report | undefined>;

  // User block operations
  isBlocked(blockerId: string, blockedId: string): Promise<boolean>;
  blockUser(block: InsertUserBlock): Promise<UserBlock>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;
  getBlockedUsers(userId: string): Promise<(UserBlock & { blockedUser?: User })[]>;

  // Companion application operations
  createCompanionApplication(application: InsertCompanionApplication): Promise<CompanionApplication>;
  getCompanionApplications(status?: string): Promise<(CompanionApplication & { user?: User })[]>;
  getCompanionApplication(id: string): Promise<CompanionApplication & { user?: User } | undefined>;
  getUserApplication(userId: string): Promise<CompanionApplication | undefined>;
  updateCompanionApplication(id: string, data: Partial<CompanionApplication>): Promise<CompanionApplication | undefined>;

  // Audit log operations
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(filters?: { entity?: string; performedBy?: string; limit?: number }): Promise<(AuditLog & { performer?: User })[]>;

  // Admin operations
  getAllUsers(filters?: { role?: string; isVerified?: boolean; search?: string }): Promise<User[]>;
  getAdminStats(): Promise<{
    totalUsers: number;
    totalProviders: number;
    verifiedProviders: number;
    pendingApplications: number;
    totalBookings: number;
    totalRevenue: string;
  }>;

  // Lead operations
  getLeads(filters?: { status?: string; source?: string; search?: string }): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  getLeadsByStatus(status: string): Promise<Lead[]>;
  searchLeads(query: string): Promise<Lead[]>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, data: Partial<Lead>): Promise<Lead | undefined>;
  deleteLead(id: string): Promise<void>;
  bulkCreateLeads(leads: InsertLead[]): Promise<Lead[]>;

  // Outreach campaign operations
  getCampaigns(filters?: { status?: string; channel?: string }): Promise<OutreachCampaign[]>;
  getCampaign(id: string): Promise<OutreachCampaign | undefined>;
  createCampaign(campaign: InsertOutreachCampaign): Promise<OutreachCampaign>;
  updateCampaign(id: string, data: Partial<OutreachCampaign>): Promise<OutreachCampaign | undefined>;
  deleteCampaign(id: string): Promise<void>;
  getCampaignStats(campaignId: string): Promise<{
    totalSent: number;
    totalDelivered: number;
    totalOpened: number;
    totalResponded: number;
    totalConverted: number;
  }>;

  // Outreach message operations
  getOutreachMessages(filters?: { campaignId?: string; leadId?: string }): Promise<OutreachMessage[]>;
  getOutreachMessage(id: string): Promise<OutreachMessage | undefined>;
  createOutreachMessage(message: InsertOutreachMessage): Promise<OutreachMessage>;
  updateOutreachMessage(id: string, data: Partial<OutreachMessage>): Promise<OutreachMessage | undefined>;
  getMessagesByLead(leadId: string): Promise<OutreachMessage[]>;
  getMessagesByCampaign(campaignId: string): Promise<OutreachMessage[]>;

  // Outreach event operations
  createOutreachEvent(event: InsertOutreachEvent): Promise<OutreachEvent>;
  getOutreachEvents(messageId: string): Promise<OutreachEvent[]>;

  // Do not contact operations
  addToDoNotContact(entry: InsertDoNotContact): Promise<DoNotContact>;
  isOnDoNotContactList(email?: string, phone?: string): Promise<boolean>;
  removeFromDoNotContact(id: string): Promise<void>;
  getDoNotContactList(): Promise<DoNotContact[]>;

  // Outreach stats
  getOutreachStats(): Promise<{
    totalLeads: number;
    leadsByStatus: Record<string, number>;
    activeCampaigns: number;
    totalMessagesSent: number;
    responseRate: number;
    conversionRate: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getProviders(filters?: {
    search?: string;
    categories?: string[];
    priceMin?: number;
    priceMax?: number;
    verifiedOnly?: boolean;
    location?: string;
  }): Promise<(User & { averageRating?: number; reviewCount?: number; startingPrice?: string })[]> {
    let query = db
      .select()
      .from(users)
      .where(
        and(
          or(eq(users.role, 'provider'), eq(users.role, 'both')),
          filters?.verifiedOnly ? eq(users.isVerified, true) : undefined,
          filters?.location ? ilike(users.location, `%${filters.location}%`) : undefined,
          filters?.search ? or(
            ilike(users.firstName, `%${filters.search}%`),
            ilike(users.lastName, `%${filters.search}%`),
            ilike(users.headline, `%${filters.search}%`)
          ) : undefined
        )
      );

    const providersList = await query;

    // Get stats for each provider
    const providersWithStats = await Promise.all(
      providersList.map(async (provider) => {
        const providerReviews = await db
          .select({ rating: reviews.rating })
          .from(reviews)
          .where(eq(reviews.providerId, provider.id));

        const averageRating = providerReviews.length > 0
          ? providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length
          : 0;

        const providerServices = await db
          .select({ price: services.price })
          .from(services)
          .where(and(eq(services.providerId, provider.id), eq(services.isActive, true)));

        const startingPrice = providerServices.length > 0
          ? Math.min(...providerServices.map((s) => parseFloat(s.price))).toString()
          : undefined;

        return {
          ...provider,
          averageRating,
          reviewCount: providerReviews.length,
          startingPrice,
        };
      })
    );

    return providersWithStats;
  }

  async getProviderWithDetails(id: string): Promise<User & {
    services?: Service[];
    reviews?: (Review & { reviewer?: User })[];
    portfolioImages?: PortfolioImage[];
    averageRating?: number;
    reviewCount?: number;
  } | undefined> {
    const [provider] = await db.select().from(users).where(eq(users.id, id));
    if (!provider) return undefined;

    const providerServices = await db
      .select()
      .from(services)
      .where(and(eq(services.providerId, id), eq(services.isActive, true)));

    const providerReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.providerId, id))
      .orderBy(desc(reviews.createdAt));

    const reviewsWithReviewers = await Promise.all(
      providerReviews.map(async (review) => {
        const [reviewer] = await db.select().from(users).where(eq(users.id, review.reviewerId));
        return { ...review, reviewer };
      })
    );

    const providerPortfolio = await db
      .select()
      .from(portfolioImages)
      .where(eq(portfolioImages.providerId, id));

    const averageRating = providerReviews.length > 0
      ? providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length
      : 0;

    return {
      ...provider,
      services: providerServices,
      reviews: reviewsWithReviewers,
      portfolioImages: providerPortfolio,
      averageRating,
      reviewCount: providerReviews.length,
    };
  }

  // Service operations
  async getServices(providerId: string): Promise<Service[]> {
    return db.select().from(services).where(eq(services.providerId, providerId));
  }

  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: string, data: Partial<Service>): Promise<Service | undefined> {
    const [service] = await db
      .update(services)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return service;
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  // Service Categories
  async getServiceCategories(): Promise<ServiceCategory[]> {
    return db.select().from(serviceCategories);
  }

  async createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory> {
    const [newCategory] = await db.insert(serviceCategories).values(category).returning();
    return newCategory;
  }

  // Booking operations
  async getBookings(userId: string, role: 'customer' | 'provider', status?: string): Promise<(Booking & {
    customer?: User;
    provider?: User;
    service?: Service;
  })[]> {
    const whereClause = role === 'provider'
      ? eq(bookings.providerId, userId)
      : eq(bookings.customerId, userId);

    const bookingsList = await db
      .select()
      .from(bookings)
      .where(and(
        whereClause,
        status === 'upcoming' ? and(
          or(eq(bookings.status, 'pending'), eq(bookings.status, 'confirmed')),
          gte(bookings.scheduledDate, new Date())
        ) : status ? eq(bookings.status, status as any) : undefined
      ))
      .orderBy(desc(bookings.scheduledDate));

    return Promise.all(
      bookingsList.map(async (booking) => {
        const [customer] = await db.select().from(users).where(eq(users.id, booking.customerId));
        const [provider] = await db.select().from(users).where(eq(users.id, booking.providerId));
        const [service] = await db.select().from(services).where(eq(services.id, booking.serviceId));
        return { ...booking, customer, provider, service };
      })
    );
  }

  async getBooking(id: string): Promise<Booking & {
    customer?: User;
    provider?: User;
    service?: Service;
  } | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    if (!booking) return undefined;

    const [customer] = await db.select().from(users).where(eq(users.id, booking.customerId));
    const [provider] = await db.select().from(users).where(eq(users.id, booking.providerId));
    const [service] = await db.select().from(services).where(eq(services.id, booking.serviceId));

    return { ...booking, customer, provider, service };
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async updateBooking(id: string, data: Partial<Booking>): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  // Review operations
  async getReviews(providerId: string): Promise<(Review & { reviewer?: User })[]> {
    const reviewsList = await db
      .select()
      .from(reviews)
      .where(eq(reviews.providerId, providerId))
      .orderBy(desc(reviews.createdAt));

    return Promise.all(
      reviewsList.map(async (review) => {
        const [reviewer] = await db.select().from(users).where(eq(users.id, review.reviewerId));
        return { ...review, reviewer };
      })
    );
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviewByBooking(bookingId: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.bookingId, bookingId));
    return review;
  }

  // Conversation operations
  async getConversations(userId: string): Promise<(Conversation & {
    otherUser?: User;
    lastMessage?: Message;
    unreadCount?: number;
  })[]> {
    const conversationsList = await db
      .select()
      .from(conversations)
      .where(
        or(
          eq(conversations.participant1Id, userId),
          eq(conversations.participant2Id, userId)
        )
      )
      .orderBy(desc(conversations.lastMessageAt));

    return Promise.all(
      conversationsList.map(async (conv) => {
        const otherUserId = conv.participant1Id === userId ? conv.participant2Id : conv.participant1Id;
        const [otherUser] = await db.select().from(users).where(eq(users.id, otherUserId));

        const lastMessages = await db
          .select()
          .from(messages)
          .where(eq(messages.conversationId, conv.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        const unreadMessages = await db
          .select({ count: sql<number>`count(*)` })
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, conv.id),
              eq(messages.isRead, false),
              sql`${messages.senderId} != ${userId}`
            )
          );

        return {
          ...conv,
          otherUser,
          lastMessage: lastMessages[0],
          unreadCount: Number(unreadMessages[0]?.count || 0),
        };
      })
    );
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conv;
  }

  async getOrCreateConversation(userId1: string, userId2: string): Promise<Conversation> {
    const existing = await db
      .select()
      .from(conversations)
      .where(
        or(
          and(eq(conversations.participant1Id, userId1), eq(conversations.participant2Id, userId2)),
          and(eq(conversations.participant1Id, userId2), eq(conversations.participant2Id, userId1))
        )
      );

    if (existing.length > 0) return existing[0];

    const [newConv] = await db
      .insert(conversations)
      .values({ participant1Id: userId1, participant2Id: userId2 })
      .returning();

    return newConv;
  }

  // Message operations
  async getMessages(conversationId: string): Promise<(Message & { sender?: User })[]> {
    const messagesList = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);

    return Promise.all(
      messagesList.map(async (msg) => {
        const [sender] = await db.select().from(users).where(eq(users.id, msg.senderId));
        return { ...msg, sender };
      })
    );
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();

    // Update conversation's lastMessageAt
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, message.conversationId));

    return newMessage;
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          sql`${messages.senderId} != ${userId}`
        )
      );
  }

  // Favorite operations
  async getFavorites(customerId: string): Promise<(Favorite & { provider?: User })[]> {
    const favoritesList = await db
      .select()
      .from(favorites)
      .where(eq(favorites.customerId, customerId));

    return Promise.all(
      favoritesList.map(async (fav) => {
        const [provider] = await db.select().from(users).where(eq(users.id, fav.providerId));
        return { ...fav, provider };
      })
    );
  }

  async isFavorited(customerId: string, providerId: string): Promise<boolean> {
    const [fav] = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.customerId, customerId), eq(favorites.providerId, providerId)));
    return !!fav;
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const [newFav] = await db.insert(favorites).values(favorite).returning();
    return newFav;
  }

  async removeFavorite(customerId: string, providerId: string): Promise<void> {
    await db
      .delete(favorites)
      .where(and(eq(favorites.customerId, customerId), eq(favorites.providerId, providerId)));
  }

  // Portfolio operations
  async getPortfolioImages(providerId: string): Promise<PortfolioImage[]> {
    return db.select().from(portfolioImages).where(eq(portfolioImages.providerId, providerId));
  }

  async addPortfolioImage(image: InsertPortfolioImage): Promise<PortfolioImage> {
    const [newImage] = await db.insert(portfolioImages).values(image).returning();
    return newImage;
  }

  async removePortfolioImage(id: string): Promise<void> {
    await db.delete(portfolioImages).where(eq(portfolioImages.id, id));
  }

  // Availability operations
  async getAvailability(providerId: string): Promise<Availability[]> {
    return db.select().from(availability).where(eq(availability.providerId, providerId));
  }

  async setAvailability(avail: InsertAvailability): Promise<Availability> {
    const [newAvail] = await db.insert(availability).values(avail).returning();
    return newAvail;
  }

  async removeAvailability(id: string): Promise<void> {
    await db.delete(availability).where(eq(availability.id, id));
  }

  // Dashboard stats
  async getDashboardStats(userId: string, role: 'customer' | 'provider'): Promise<{
    upcomingBookings: number;
    totalEarnings?: string;
    averageRating?: number;
    responseTime?: string;
    completedBookings?: number;
  }> {
    const upcomingBookingsQuery = await db
      .select({ count: sql<number>`count(*)` })
      .from(bookings)
      .where(
        and(
          role === 'provider' ? eq(bookings.providerId, userId) : eq(bookings.customerId, userId),
          or(eq(bookings.status, 'pending'), eq(bookings.status, 'confirmed')),
          gte(bookings.scheduledDate, new Date())
        )
      );

    const completedBookingsQuery = await db
      .select({ count: sql<number>`count(*)` })
      .from(bookings)
      .where(
        and(
          role === 'provider' ? eq(bookings.providerId, userId) : eq(bookings.customerId, userId),
          eq(bookings.status, 'completed')
        )
      );

    let totalEarnings = "0.00";
    let averageRating: number | undefined;

    if (role === 'provider') {
      const earningsQuery = await db
        .select({ total: sql<string>`COALESCE(SUM(CAST(${bookings.totalPrice} AS DECIMAL)), 0)` })
        .from(bookings)
        .where(
          and(eq(bookings.providerId, userId), eq(bookings.status, 'completed'))
        );
      totalEarnings = parseFloat(earningsQuery[0]?.total || "0").toFixed(2);

      const ratingsQuery = await db
        .select({ rating: reviews.rating })
        .from(reviews)
        .where(eq(reviews.providerId, userId));
      
      if (ratingsQuery.length > 0) {
        averageRating = ratingsQuery.reduce((sum, r) => sum + r.rating, 0) / ratingsQuery.length;
      }
    }

    return {
      upcomingBookings: Number(upcomingBookingsQuery[0]?.count || 0),
      totalEarnings: role === 'provider' ? totalEarnings : undefined,
      averageRating,
      responseTime: "< 1hr",
      completedBookings: Number(completedBookingsQuery[0]?.count || 0),
    };
  }

  // Payment operations
  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment;
  }

  async getPaymentByBooking(bookingId: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.bookingId, bookingId));
    return payment;
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async updatePayment(id: string, data: Partial<Payment>): Promise<Payment | undefined> {
    const [payment] = await db
      .update(payments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(payments.id, id))
      .returning();
    return payment;
  }

  async updatePaymentByBooking(bookingId: string, data: Partial<Payment>): Promise<Payment | undefined> {
    const [payment] = await db
      .update(payments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(payments.bookingId, bookingId))
      .returning();
    return payment;
  }

  async getProviderEarnings(providerId: string): Promise<{ total: string; pending: string; transactions: Transaction[] }> {
    const completedPayments = await db
      .select({ total: sql<string>`COALESCE(SUM(CAST(${payments.providerAmount} AS DECIMAL)), 0)` })
      .from(payments)
      .where(and(eq(payments.providerId, providerId), eq(payments.status, 'succeeded')));

    const pendingPayments = await db
      .select({ total: sql<string>`COALESCE(SUM(CAST(${payments.providerAmount} AS DECIMAL)), 0)` })
      .from(payments)
      .where(and(eq(payments.providerId, providerId), eq(payments.status, 'pending')));

    const transactionsList = await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, providerId))
      .orderBy(desc(transactions.createdAt))
      .limit(50);

    return {
      total: parseFloat(completedPayments[0]?.total || "0").toFixed(2),
      pending: parseFloat(pendingPayments[0]?.total || "0").toFixed(2),
      transactions: transactionsList,
    };
  }

  // Transaction operations
  async getTransactions(userId: string): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  // Notification operations
  async getNotifications(userId: string, unreadOnly = false): Promise<Notification[]> {
    const query = unreadOnly
      ? and(eq(notifications.userId, userId), eq(notifications.isRead, false))
      : eq(notifications.userId, userId);

    return db
      .select()
      .from(notifications)
      .where(query)
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationRead(id: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsRead(userId: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return Number(result?.count || 0);
  }

  // Verification document operations
  async getVerificationDocuments(userId: string): Promise<VerificationDocument[]> {
    return db
      .select()
      .from(verificationDocuments)
      .where(eq(verificationDocuments.userId, userId))
      .orderBy(desc(verificationDocuments.createdAt));
  }

  async createVerificationDocument(doc: InsertVerificationDocument): Promise<VerificationDocument> {
    const [newDoc] = await db.insert(verificationDocuments).values(doc).returning();
    return newDoc;
  }

  async updateVerificationDocument(id: string, data: Partial<VerificationDocument>): Promise<VerificationDocument | undefined> {
    const [doc] = await db
      .update(verificationDocuments)
      .set(data)
      .where(eq(verificationDocuments.id, id))
      .returning();
    return doc;
  }

  async getPendingVerifications(): Promise<(VerificationDocument & { user?: User })[]> {
    const docs = await db
      .select()
      .from(verificationDocuments)
      .where(eq(verificationDocuments.status, 'pending'))
      .orderBy(verificationDocuments.createdAt);

    return Promise.all(
      docs.map(async (doc) => {
        const [user] = await db.select().from(users).where(eq(users.id, doc.userId));
        return { ...doc, user };
      })
    );
  }

  // Emergency contact operations
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.userId, userId))
      .orderBy(desc(emergencyContacts.isPrimary));
  }

  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const [newContact] = await db.insert(emergencyContacts).values(contact).returning();
    return newContact;
  }

  async updateEmergencyContact(id: string, data: Partial<EmergencyContact>): Promise<EmergencyContact | undefined> {
    const [contact] = await db
      .update(emergencyContacts)
      .set(data)
      .where(eq(emergencyContacts.id, id))
      .returning();
    return contact;
  }

  async deleteEmergencyContact(id: string): Promise<void> {
    await db.delete(emergencyContacts).where(eq(emergencyContacts.id, id));
  }

  // Report operations
  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getReports(status?: string): Promise<(Report & { reporter?: User; reportedUser?: User })[]> {
    const query = status ? eq(reports.status, status) : undefined;
    const reportsList = await db
      .select()
      .from(reports)
      .where(query)
      .orderBy(desc(reports.createdAt));

    return Promise.all(
      reportsList.map(async (report) => {
        const [reporter] = await db.select().from(users).where(eq(users.id, report.reporterId));
        const [reportedUser] = await db.select().from(users).where(eq(users.id, report.reportedUserId));
        return { ...report, reporter, reportedUser };
      })
    );
  }

  async updateReport(id: string, data: Partial<Report>): Promise<Report | undefined> {
    const [report] = await db
      .update(reports)
      .set(data)
      .where(eq(reports.id, id))
      .returning();
    return report;
  }

  // User block operations
  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    const [block] = await db
      .select()
      .from(userBlocks)
      .where(and(eq(userBlocks.blockerId, blockerId), eq(userBlocks.blockedId, blockedId)));
    return !!block;
  }

  async blockUser(block: InsertUserBlock): Promise<UserBlock> {
    const [newBlock] = await db.insert(userBlocks).values(block).returning();
    return newBlock;
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    await db
      .delete(userBlocks)
      .where(and(eq(userBlocks.blockerId, blockerId), eq(userBlocks.blockedId, blockedId)));
  }

  async getBlockedUsers(userId: string): Promise<(UserBlock & { blockedUser?: User })[]> {
    const blocks = await db
      .select()
      .from(userBlocks)
      .where(eq(userBlocks.blockerId, userId));

    return Promise.all(
      blocks.map(async (block) => {
        const [blockedUser] = await db.select().from(users).where(eq(users.id, block.blockedId));
        return { ...block, blockedUser };
      })
    );
  }

  // Companion application operations
  async createCompanionApplication(application: InsertCompanionApplication): Promise<CompanionApplication> {
    const [newApp] = await db.insert(companionApplications).values(application).returning();
    return newApp;
  }

  async getCompanionApplications(status?: string): Promise<(CompanionApplication & { user?: User })[]> {
    const whereClause = status ? eq(companionApplications.status, status as any) : undefined;
    const apps = await db
      .select()
      .from(companionApplications)
      .where(whereClause)
      .orderBy(desc(companionApplications.createdAt));

    return Promise.all(
      apps.map(async (app) => {
        const [user] = await db.select().from(users).where(eq(users.id, app.userId));
        return { ...app, user };
      })
    );
  }

  async getCompanionApplication(id: string): Promise<CompanionApplication & { user?: User } | undefined> {
    const [app] = await db.select().from(companionApplications).where(eq(companionApplications.id, id));
    if (!app) return undefined;

    const [user] = await db.select().from(users).where(eq(users.id, app.userId));
    return { ...app, user };
  }

  async getUserApplication(userId: string): Promise<CompanionApplication | undefined> {
    const [app] = await db
      .select()
      .from(companionApplications)
      .where(eq(companionApplications.userId, userId))
      .orderBy(desc(companionApplications.createdAt));
    return app;
  }

  async updateCompanionApplication(id: string, data: Partial<CompanionApplication>): Promise<CompanionApplication | undefined> {
    const [app] = await db
      .update(companionApplications)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(companionApplications.id, id))
      .returning();
    return app;
  }

  // Audit log operations
  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [newLog] = await db.insert(auditLogs).values(log).returning();
    return newLog;
  }

  async getAuditLogs(filters?: { entity?: string; performedBy?: string; limit?: number }): Promise<(AuditLog & { performer?: User })[]> {
    const conditions = [];
    if (filters?.entity) conditions.push(eq(auditLogs.entity, filters.entity));
    if (filters?.performedBy) conditions.push(eq(auditLogs.performedBy, filters.performedBy));

    const logs = await db
      .select()
      .from(auditLogs)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(auditLogs.createdAt))
      .limit(filters?.limit || 100);

    return Promise.all(
      logs.map(async (log) => {
        const [performer] = await db.select().from(users).where(eq(users.id, log.performedBy));
        return { ...log, performer };
      })
    );
  }

  // Admin operations
  async getAllUsers(filters?: { role?: string; isVerified?: boolean; search?: string }): Promise<User[]> {
    const conditions = [];
    if (filters?.role) conditions.push(eq(users.role, filters.role as any));
    if (filters?.isVerified !== undefined) conditions.push(eq(users.isVerified, filters.isVerified));
    if (filters?.search) {
      conditions.push(
        or(
          ilike(users.firstName, `%${filters.search}%`),
          ilike(users.lastName, `%${filters.search}%`),
          ilike(users.email, `%${filters.search}%`)
        )
      );
    }

    return db
      .select()
      .from(users)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(users.createdAt));
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    totalProviders: number;
    verifiedProviders: number;
    pendingApplications: number;
    totalBookings: number;
    totalRevenue: string;
  }> {
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [providerCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(or(eq(users.role, 'provider'), eq(users.role, 'both')));
    const [verifiedCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(and(or(eq(users.role, 'provider'), eq(users.role, 'both')), eq(users.isVerified, true)));
    const [pendingApps] = await db
      .select({ count: sql<number>`count(*)` })
      .from(companionApplications)
      .where(eq(companionApplications.status, 'pending'));
    const [bookingCount] = await db.select({ count: sql<number>`count(*)` }).from(bookings);
    const [revenue] = await db
      .select({ total: sql<string>`COALESCE(SUM(CAST(${bookings.totalPrice} AS DECIMAL)), 0)` })
      .from(bookings)
      .where(eq(bookings.status, 'completed'));

    return {
      totalUsers: Number(userCount?.count || 0),
      totalProviders: Number(providerCount?.count || 0),
      verifiedProviders: Number(verifiedCount?.count || 0),
      pendingApplications: Number(pendingApps?.count || 0),
      totalBookings: Number(bookingCount?.count || 0),
      totalRevenue: revenue?.total || "0",
    };
  }

  // Lead operations
  async getLeads(filters?: { status?: string; source?: string; search?: string }): Promise<Lead[]> {
    const conditions = [];
    if (filters?.status) conditions.push(eq(leads.status, filters.status as any));
    if (filters?.source) conditions.push(eq(leads.source, filters.source));
    if (filters?.search) {
      conditions.push(
        or(
          ilike(leads.name, `%${filters.search}%`),
          ilike(leads.email, `%${filters.search}%`),
          ilike(leads.instagramHandle, `%${filters.search}%`)
        )
      );
    }

    return db
      .select()
      .from(leads)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(leads.createdAt));
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async getLeadsByStatus(status: string): Promise<Lead[]> {
    return db
      .select()
      .from(leads)
      .where(eq(leads.status, status as any))
      .orderBy(desc(leads.createdAt));
  }

  async searchLeads(query: string): Promise<Lead[]> {
    return db
      .select()
      .from(leads)
      .where(
        or(
          ilike(leads.name, `%${query}%`),
          ilike(leads.email, `%${query}%`),
          ilike(leads.instagramHandle, `%${query}%`),
          ilike(leads.phone, `%${query}%`)
        )
      )
      .orderBy(desc(leads.createdAt));
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [newLead] = await db.insert(leads).values(lead).returning();
    return newLead;
  }

  async updateLead(id: string, data: Partial<Lead>): Promise<Lead | undefined> {
    const [lead] = await db
      .update(leads)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(leads.id, id))
      .returning();
    return lead;
  }

  async deleteLead(id: string): Promise<void> {
    await db.delete(leads).where(eq(leads.id, id));
  }

  async bulkCreateLeads(leadsData: InsertLead[]): Promise<Lead[]> {
    if (leadsData.length === 0) return [];
    const newLeads = await db.insert(leads).values(leadsData).returning();
    return newLeads;
  }

  // Outreach campaign operations
  async getCampaigns(filters?: { status?: string; channel?: string }): Promise<OutreachCampaign[]> {
    const conditions = [];
    if (filters?.status) conditions.push(eq(outreachCampaigns.status, filters.status as any));
    if (filters?.channel) conditions.push(eq(outreachCampaigns.channel, filters.channel as any));

    return db
      .select()
      .from(outreachCampaigns)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(outreachCampaigns.createdAt));
  }

  async getCampaign(id: string): Promise<OutreachCampaign | undefined> {
    const [campaign] = await db.select().from(outreachCampaigns).where(eq(outreachCampaigns.id, id));
    return campaign;
  }

  async createCampaign(campaign: InsertOutreachCampaign): Promise<OutreachCampaign> {
    const [newCampaign] = await db.insert(outreachCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateCampaign(id: string, data: Partial<OutreachCampaign>): Promise<OutreachCampaign | undefined> {
    const [campaign] = await db
      .update(outreachCampaigns)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(outreachCampaigns.id, id))
      .returning();
    return campaign;
  }

  async deleteCampaign(id: string): Promise<void> {
    await db.delete(outreachCampaigns).where(eq(outreachCampaigns.id, id));
  }

  async getCampaignStats(campaignId: string): Promise<{
    totalSent: number;
    totalDelivered: number;
    totalOpened: number;
    totalResponded: number;
    totalConverted: number;
  }> {
    const msgs = await db
      .select()
      .from(outreachMessages)
      .where(eq(outreachMessages.campaignId, campaignId));

    const sentCount = msgs.filter(m => m.sentAt !== null).length;
    const deliveredCount = msgs.filter(m => m.deliveredAt !== null).length;
    const openedCount = msgs.filter(m => m.readAt !== null).length;
    const respondedCount = msgs.filter(m => m.respondedAt !== null).length;

    const leadIds = msgs.map(m => m.leadId);
    let convertedCount = 0;
    if (leadIds.length > 0) {
      const convertedLeads = await db
        .select({ count: sql<number>`count(*)` })
        .from(leads)
        .where(and(inArray(leads.id, leadIds), eq(leads.status, 'converted')));
      convertedCount = Number(convertedLeads[0]?.count || 0);
    }

    return {
      totalSent: sentCount,
      totalDelivered: deliveredCount,
      totalOpened: openedCount,
      totalResponded: respondedCount,
      totalConverted: convertedCount,
    };
  }

  // Outreach message operations
  async getOutreachMessages(filters?: { campaignId?: string; leadId?: string }): Promise<OutreachMessage[]> {
    const conditions = [];
    if (filters?.campaignId) conditions.push(eq(outreachMessages.campaignId, filters.campaignId));
    if (filters?.leadId) conditions.push(eq(outreachMessages.leadId, filters.leadId));

    return db
      .select()
      .from(outreachMessages)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(outreachMessages.createdAt));
  }

  async getOutreachMessage(id: string): Promise<OutreachMessage | undefined> {
    const [message] = await db.select().from(outreachMessages).where(eq(outreachMessages.id, id));
    return message;
  }

  async createOutreachMessage(message: InsertOutreachMessage): Promise<OutreachMessage> {
    const [newMessage] = await db.insert(outreachMessages).values(message).returning();
    return newMessage;
  }

  async updateOutreachMessage(id: string, data: Partial<OutreachMessage>): Promise<OutreachMessage | undefined> {
    const [message] = await db
      .update(outreachMessages)
      .set(data)
      .where(eq(outreachMessages.id, id))
      .returning();
    return message;
  }

  async getMessagesByLead(leadId: string): Promise<OutreachMessage[]> {
    return db
      .select()
      .from(outreachMessages)
      .where(eq(outreachMessages.leadId, leadId))
      .orderBy(desc(outreachMessages.createdAt));
  }

  async getMessagesByCampaign(campaignId: string): Promise<OutreachMessage[]> {
    return db
      .select()
      .from(outreachMessages)
      .where(eq(outreachMessages.campaignId, campaignId))
      .orderBy(desc(outreachMessages.createdAt));
  }

  // Outreach event operations
  async createOutreachEvent(event: InsertOutreachEvent): Promise<OutreachEvent> {
    const [newEvent] = await db.insert(outreachEvents).values(event).returning();
    return newEvent;
  }

  async getOutreachEvents(messageId: string): Promise<OutreachEvent[]> {
    return db
      .select()
      .from(outreachEvents)
      .where(eq(outreachEvents.messageId, messageId))
      .orderBy(desc(outreachEvents.createdAt));
  }

  // Do not contact operations
  async addToDoNotContact(entry: InsertDoNotContact): Promise<DoNotContact> {
    const [newEntry] = await db.insert(doNotContact).values(entry).returning();
    return newEntry;
  }

  async isOnDoNotContactList(email?: string, phone?: string): Promise<boolean> {
    if (!email && !phone) return false;

    const conditions = [];
    if (email) conditions.push(eq(doNotContact.email, email));
    if (phone) conditions.push(eq(doNotContact.phone, phone));

    const [entry] = await db
      .select()
      .from(doNotContact)
      .where(or(...conditions));
    return !!entry;
  }

  async removeFromDoNotContact(id: string): Promise<void> {
    await db.delete(doNotContact).where(eq(doNotContact.id, id));
  }

  async getDoNotContactList(): Promise<DoNotContact[]> {
    return db.select().from(doNotContact).orderBy(desc(doNotContact.createdAt));
  }

  // Outreach stats
  async getOutreachStats(): Promise<{
    totalLeads: number;
    leadsByStatus: Record<string, number>;
    activeCampaigns: number;
    totalMessagesSent: number;
    responseRate: number;
    conversionRate: number;
  }> {
    const [leadCount] = await db.select({ count: sql<number>`count(*)` }).from(leads);
    const [activeCampaignCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(outreachCampaigns)
      .where(eq(outreachCampaigns.status, 'active'));

    const allLeads = await db.select({ status: leads.status }).from(leads);
    const leadsByStatus: Record<string, number> = {};
    for (const lead of allLeads) {
      const status = lead.status || 'new';
      leadsByStatus[status] = (leadsByStatus[status] || 0) + 1;
    }

    const allMessages = await db.select().from(outreachMessages);
    const sentMessages = allMessages.filter(m => m.sentAt !== null);
    const respondedMessages = allMessages.filter(m => m.respondedAt !== null);

    const responseRate = sentMessages.length > 0
      ? (respondedMessages.length / sentMessages.length) * 100
      : 0;

    const [convertedCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(leads)
      .where(eq(leads.status, 'converted'));

    const totalLeadsCount = Number(leadCount?.count || 0);
    const conversionRate = totalLeadsCount > 0
      ? (Number(convertedCount?.count || 0) / totalLeadsCount) * 100
      : 0;

    return {
      totalLeads: totalLeadsCount,
      leadsByStatus,
      activeCampaigns: Number(activeCampaignCount?.count || 0),
      totalMessagesSent: sentMessages.length,
      responseRate: Math.round(responseRate * 100) / 100,
      conversionRate: Math.round(conversionRate * 100) / 100,
    };
  }
}

export const storage = new DatabaseStorage();
