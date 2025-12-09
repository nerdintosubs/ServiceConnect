import { db } from "./db";
import { users, services, serviceCategories } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Seed service categories
  const categories = [
    { id: "cat-coffee", name: "Coffee Date", description: "Casual daytime connection over coffee or brunch", icon: "coffee" },
    { id: "cat-dinner", name: "Dinner Companion", description: "Elegant evening company for dining experiences", icon: "wine" },
    { id: "cat-private", name: "Private Meet", description: "Discreet personal time in a private setting", icon: "lock" },
    { id: "cat-event", name: "Event Partner", description: "Social event companion for parties and gatherings", icon: "calendar" },
    { id: "cat-extended", name: "Extended Escape", description: "Half-day or full-day companion experience", icon: "plane" },
  ];

  for (const cat of categories) {
    await db.insert(serviceCategories).values(cat).onConflictDoNothing();
  }
  console.log("Service categories seeded");

  // Seed companion profiles
  const companions = [
    {
      id: "velvet-doorstep-spa-001",
      email: "velvet@meetmuse.blr",
      firstName: "Velvet",
      lastName: "Muse",
      profileImageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop",
      role: "provider" as const,
      bio: "Experience the art of refined companionship. With a background in hospitality and a passion for creating memorable moments, I bring warmth, intelligence, and genuine connection to every encounter. Whether it's an intimate coffee date or an elegant evening affair, I ensure every moment feels special.",
      headline: "Premium Companion for Discerning Gentlemen",
      location: "Bangalore",
      phone: "7068344125",
      isVerified: true,
      verificationStatus: "verified" as const,
    },
    {
      id: "companion-ruby-002",
      email: "ruby@meetmuse.blr",
      firstName: "Ruby",
      lastName: "Starlight",
      profileImageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop",
      role: "provider" as const,
      bio: "Refined elegance meets warmth. I specialize in upscale dinner experiences and social events where discretion and sophistication are paramount. My passion for art, wine, and meaningful conversation makes every encounter memorable.",
      headline: "Elegant Dinner Companion & Event Partner",
      location: "Koramangala, Bangalore",
      phone: "9876543210",
      isVerified: true,
      verificationStatus: "verified" as const,
    },
    {
      id: "companion-maya-003",
      email: "maya@meetmuse.blr",
      firstName: "Maya",
      lastName: "Bloom",
      profileImageUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=600&fit=crop",
      role: "provider" as const,
      bio: "Your perfect companion for casual coffee conversations and afternoon escapes. I bring genuine warmth and easy-going charm to every meeting. Whether it is a cozy cafe or a quiet park, I make every moment feel special.",
      headline: "Coffee Date Specialist",
      location: "Indiranagar, Bangalore",
      phone: "9876543211",
      isVerified: true,
      verificationStatus: "verified" as const,
    },
    {
      id: "companion-aria-004",
      email: "aria@meetmuse.blr",
      firstName: "Aria",
      lastName: "Noir",
      profileImageUrl: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop",
      role: "provider" as const,
      bio: "Premium private experiences with the utmost discretion. I cater to those who value exclusivity and genuine connection. My background in hospitality ensures you feel comfortable and valued throughout our time together.",
      headline: "Private Meet Expert",
      location: "Whitefield, Bangalore",
      phone: "9876543212",
      isVerified: true,
      verificationStatus: "verified" as const,
    },
    {
      id: "companion-luna-005",
      email: "luna@meetmuse.blr",
      firstName: "Luna",
      lastName: "Grace",
      profileImageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop",
      role: "provider" as const,
      bio: "For those seeking extended companionship for getaways, weekend retreats, or day-long experiences. I am well-traveled, cultured, and adaptable to any setting from beach resorts to business trips.",
      headline: "Extended Escape Specialist",
      location: "MG Road, Bangalore",
      phone: "9876543213",
      isVerified: false,
      verificationStatus: "pending" as const,
    },
  ];

  for (const companion of companions) {
    await db.insert(users).values(companion).onConflictDoNothing();
  }
  console.log("Companions seeded");

  // Seed services for each companion
  const allServices = [
    // Velvet Muse services
    { id: "svc-coffee-1", providerId: "velvet-doorstep-spa-001", title: "Morning Coffee Date", description: "Start your day with warmth and great conversation over artisan coffee.", price: "2499.00", duration: 90, categoryId: "cat-coffee", isActive: true },
    { id: "svc-coffee-2", providerId: "velvet-doorstep-spa-001", title: "Brunch Companion", description: "Leisurely weekend brunch at upscale venues.", price: "3499.00", duration: 120, categoryId: "cat-coffee", isActive: true },
    { id: "svc-dinner-1", providerId: "velvet-doorstep-spa-001", title: "Dinner Date", description: "Elegant evening at Bangalore's finest restaurants.", price: "4999.00", duration: 180, categoryId: "cat-dinner", isActive: true },
    { id: "svc-dinner-2", providerId: "velvet-doorstep-spa-001", title: "Late Night Companion", description: "Extended dinner experience with drinks and conversation.", price: "5999.00", duration: 240, categoryId: "cat-dinner", isActive: true },
    { id: "svc-private-1", providerId: "velvet-doorstep-spa-001", title: "Private Meet - 1 Hour", description: "One hour of exclusive, discreet companionship.", price: "3999.00", duration: 60, categoryId: "cat-private", isActive: true },
    { id: "svc-private-2", providerId: "velvet-doorstep-spa-001", title: "Private Meet - 2 Hours", description: "Two hours for deeper connection and relaxed pace.", price: "6999.00", duration: 120, categoryId: "cat-private", isActive: true },
    { id: "svc-private-3", providerId: "velvet-doorstep-spa-001", title: "Private Meet - 4 Hours", description: "Extended private session for those who want to take their time.", price: "11999.00", duration: 240, categoryId: "cat-private", isActive: true },
    { id: "svc-event-1", providerId: "velvet-doorstep-spa-001", title: "Event Companion", description: "Your elegant plus-one for corporate events or social gatherings.", price: "7999.00", duration: 300, categoryId: "cat-event", isActive: true },
    { id: "svc-extended-1", providerId: "velvet-doorstep-spa-001", title: "Half-Day Escape", description: "Six hours of companionship for outings, shopping, or relaxation.", price: "14999.00", duration: 360, categoryId: "cat-extended", isActive: true },
    { id: "svc-extended-2", providerId: "velvet-doorstep-spa-001", title: "Full-Day Experience", description: "Complete day companion for any adventure.", price: "24999.00", duration: 720, categoryId: "cat-extended", isActive: true },

    // Ruby Starlight - Dinner & Event specialist
    { id: "svc-ruby-dinner-1", providerId: "companion-ruby-002", title: "Candlelight Dinner", description: "An elegant evening at Bangalore's finest restaurants.", price: "5999.00", duration: 180, categoryId: "cat-dinner", isActive: true },
    { id: "svc-ruby-dinner-2", providerId: "companion-ruby-002", title: "Late Night Supper", description: "Extended dinner experience with drinks and conversation.", price: "7999.00", duration: 240, categoryId: "cat-dinner", isActive: true },
    { id: "svc-ruby-event-1", providerId: "companion-ruby-002", title: "Corporate Event Partner", description: "Professional companion for business dinners or networking.", price: "8999.00", duration: 300, categoryId: "cat-event", isActive: true },
    { id: "svc-ruby-event-2", providerId: "companion-ruby-002", title: "Wedding Guest", description: "Your elegant plus-one for weddings and formal celebrations.", price: "9999.00", duration: 360, categoryId: "cat-event", isActive: true },

    // Maya Bloom - Coffee date specialist
    { id: "svc-maya-coffee-1", providerId: "companion-maya-003", title: "Morning Coffee", description: "Start your day right with warmth and great conversation.", price: "2499.00", duration: 90, categoryId: "cat-coffee", isActive: true },
    { id: "svc-maya-coffee-2", providerId: "companion-maya-003", title: "Afternoon Tea", description: "A relaxed afternoon together at a charming cafe.", price: "2999.00", duration: 120, categoryId: "cat-coffee", isActive: true },
    { id: "svc-maya-coffee-3", providerId: "companion-maya-003", title: "Weekend Brunch", description: "Leisurely weekend brunch with great food and company.", price: "3499.00", duration: 150, categoryId: "cat-coffee", isActive: true },
    { id: "svc-maya-dinner-1", providerId: "companion-maya-003", title: "Casual Dinner", description: "Relaxed dinner at a cozy restaurant of your choice.", price: "4499.00", duration: 180, categoryId: "cat-dinner", isActive: true },

    // Aria Noir - Private meet expert
    { id: "svc-aria-private-1", providerId: "companion-aria-004", title: "Private Hour", description: "One hour of exclusive, discreet companionship.", price: "4999.00", duration: 60, categoryId: "cat-private", isActive: true },
    { id: "svc-aria-private-2", providerId: "companion-aria-004", title: "Private Duo", description: "Two hours for deeper connection and relaxed pace.", price: "8999.00", duration: 120, categoryId: "cat-private", isActive: true },
    { id: "svc-aria-private-3", providerId: "companion-aria-004", title: "Private Premium", description: "Four hours of premium private companionship.", price: "14999.00", duration: 240, categoryId: "cat-private", isActive: true },
    { id: "svc-aria-dinner-1", providerId: "companion-aria-004", title: "Intimate Dinner", description: "Private dining experience followed by quiet conversation.", price: "6999.00", duration: 180, categoryId: "cat-dinner", isActive: true },

    // Luna Grace - Extended escape specialist
    { id: "svc-luna-extended-1", providerId: "companion-luna-005", title: "Half-Day Retreat", description: "Six hours of companionship for outings, shopping, or relaxation.", price: "15999.00", duration: 360, categoryId: "cat-extended", isActive: true },
    { id: "svc-luna-extended-2", providerId: "companion-luna-005", title: "Full-Day Experience", description: "Complete day companion for any adventure or occasion.", price: "27999.00", duration: 720, categoryId: "cat-extended", isActive: true },
    { id: "svc-luna-event-1", providerId: "companion-luna-005", title: "Weekend Getaway Partner", description: "Travel companion for weekend trips and getaways.", price: "39999.00", duration: 1440, categoryId: "cat-extended", isActive: true },
    { id: "svc-luna-coffee-1", providerId: "companion-luna-005", title: "Introduction Coffee", description: "Get to know each other over a relaxed coffee meeting.", price: "2999.00", duration: 90, categoryId: "cat-coffee", isActive: true },
  ];

  for (const service of allServices) {
    await db.insert(services).values(service).onConflictDoNothing();
  }
  console.log("Services seeded");

  console.log("Database seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
