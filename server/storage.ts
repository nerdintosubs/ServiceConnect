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
}

export const storage = new DatabaseStorage();
