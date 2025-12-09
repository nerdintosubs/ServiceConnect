# MeetMuse BLR - Exclusive Companion Platform

## Overview
MeetMuse BLR is an exclusive companion platform for Bangalore, connecting verified companions with discerning clients for 1-on-1 meet experiences. The platform emphasizes discretion, safety through verification, transparent pricing with hourly rates, and genuine connections.

## Target Market
**Bangalore only** - Both companions and clients are based in Bangalore, India.

## Tech Stack
- **Frontend**: React with Vite, TailwindCSS, Shadcn/UI components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OpenID Connect)
- **Payments**: Direct/Offline (client pays companion directly)
- **Routing**: Wouter (frontend), Express (backend)
- **State Management**: TanStack Query

## Project Structure
```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/          # Custom React hooks (useAuth)
│   │   ├── lib/            # Utility functions
│   │   └── pages/          # Page components
├── server/                 # Backend Express server
│   ├── db.ts              # Database connection
│   ├── replitAuth.ts      # Authentication handler
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database operations
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Drizzle schema definitions
└── design_guidelines.md    # Frontend design specifications
```

## Key Features
1. **User Authentication**: Secure login with Replit Auth
2. **Dual User Types**: Companions (providers) and clients (customers)
3. **Meet Types**: Coffee Date, Dinner Companion, Private Meet, Event Partner, Extended Escape
4. **Hourly Booking**: Services priced by the hour with flexible durations
5. **Chat First**: Messaging before booking for comfort and expectations
6. **Verified Profiles**: Companion verification for trust
7. **Reviews & Ratings**: Build reputation through client feedback
8. **Favorites**: Clients can save favorite companions
9. **Dark Mode**: Premium noir aesthetic with rose-gold accents
10. **Location Focus**: Bangalore-exclusive platform

## Database Tables
- `users`: User accounts (companions and clients)
- `sessions`: Auth session storage
- `services`: Meet offerings with hourly rates
- `service_categories`: Meet types (Coffee, Dinner, Private, Event, Extended)
- `bookings`: Booking records with location and duration
- `reviews`: Client reviews
- `conversations`: Message threads
- `messages`: Individual messages
- `favorites`: Saved companions
- `portfolio_images`: Companion portfolio
- `availability`: Companion availability slots
- `payments`: Payment records
- `transactions`: Transaction history
- `notifications`: User notifications

## API Routes
- `GET/POST /api/auth/*`: Authentication endpoints
- `GET/PATCH /api/profile`: User profile management
- `GET /api/providers`: Browse companions with filters
- `GET/POST/PATCH/DELETE /api/services`: Service CRUD
- `GET/POST/PATCH /api/bookings`: Booking management
- `GET/POST /api/reviews`: Review system
- `GET/POST /api/conversations`: Messaging
- `GET/POST/DELETE /api/favorites`: Favorite companions
- `GET /api/dashboard/stats`: Dashboard statistics

## Design System
- **Theme**: Noir luxe with rose-gold/amber accents
- **Primary font**: Inter (body), Playfair Display (headlines)
- **Colors**: Dark backgrounds, rose/amber gradients
- **Mood**: Sophisticated, discreet, premium
- Dark mode is the primary (and only) theme

## Development
- Run `npm run dev` to start the development server
- Run `npm run db:push` to sync database schema
- Run `npx tsx server/seed.ts` to seed sample companions and services
- The app runs on port 5000

## Sample Data
The platform includes 5 sample companions for demonstration:
1. **Velvet Muse** - Premium all-round companion (verified)
2. **Ruby Starlight** - Dinner & Event specialist (verified)
3. **Maya Bloom** - Coffee Date specialist (verified)
4. **Aria Noir** - Private Meet expert (verified)
5. **Luna Grace** - Extended Escape specialist (pending verification)

Each companion has 3-10 services across different meet categories.

## Payment Model
Payments are handled directly between companions and clients (offline/direct).
Platform takes a 10% fee concept but does not process online payments.

## Meet Types & Pricing
- Coffee Date: Starting ₹2,499 (90 min)
- Dinner Companion: Starting ₹4,999 (3 hrs)
- Private Meet: ₹3,999 - ₹11,999 (1-4 hrs)
- Event Partner: ₹7,999 (5 hrs)
- Extended Escape: ₹14,999 - ₹24,999 (6-12 hrs)

## Outreach System (Admin)
Complete automated outreach system for recruiting companions:
- **Lead Management**: Track Instagram models, content creators, boudoir models
- **Multi-Channel Campaigns**: Email (via SendGrid) and WhatsApp (manual)
- **Campaign Features**: Template editor with merge fields ({{name}}, {{niche}}, {{follower_count}})
- **Conversion Tracking**: Funnel stages (new → contacted → responded → interested → converted)
- **Compliance**: Do-not-contact list, audit logging

### Admin Outreach Routes
- `GET/POST /api/admin/leads`: Lead CRUD
- `GET/POST/PATCH/DELETE /api/admin/campaigns`: Campaign management
- `POST /api/admin/campaigns/:id/send`: Trigger campaign sends
- `GET/POST/DELETE /api/admin/do-not-contact`: DNC list management

## SEO Implementation
- **Meta Tags**: Title, description, keywords, Open Graph, Twitter Cards
- **JSON-LD**: Organization, FAQ, Breadcrumb, Service, Profile structured data
- **Files**: sitemap.xml, robots.txt in client/public
- **Component**: Reusable SEO component at client/src/components/seo.tsx

## Recent Changes (December 2024)
- Added automated outreach system for companion recruitment
- Integrated SendGrid for email campaigns
- Implemented comprehensive SEO with meta tags and JSON-LD structured data
- Created sitemap.xml and robots.txt for search engine indexing
- Rebranded from ServiceConnect to MeetMuse BLR
- Pivoted from spa/massage to companion/meet platform
- Updated design to noir luxe aesthetic
- Created meet-focused service categories
- Updated landing page, become-provider, header, footer
- Sample companion "Velvet Muse" with full service catalog
