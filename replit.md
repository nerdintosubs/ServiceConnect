# ServiceConnect Bangalore - Secure Marketplace Platform

## Overview
ServiceConnect Bangalore is a secure marketplace platform targeting Bangalore that empowers women service providers to connect with customers for personalized services like private meetings and photoshoots. The platform emphasizes safety through user verification, transparency in pricing and availability, and fair compensation.

## Target Market
**Bangalore only** - Both providers and customers are based in Bangalore, India.

## Tech Stack
- **Frontend**: React with Vite, TailwindCSS, Shadcn/UI components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OpenID Connect)
- **Payments**: Offline/Direct (no online payment processing)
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
2. **Dual User Types**: Service providers and customers with distinct interfaces
3. **Service Listings**: Providers can list and manage their services
4. **Booking System**: Complete booking flow with scheduling
5. **Messaging**: In-app messaging between users
6. **Reviews & Ratings**: Trust system with reviews
7. **Favorites**: Customers can save favorite providers
8. **Dashboard**: Stats and quick actions for both user types
9. **Dark Mode**: Full theme support
10. **Location Focus**: Bangalore-targeted platform

## Database Tables
- `users`: User accounts (customers and providers)
- `sessions`: Auth session storage
- `services`: Services offered by providers
- `service_categories`: Service categorization
- `bookings`: Booking records
- `reviews`: Customer reviews
- `conversations`: Message threads
- `messages`: Individual messages
- `favorites`: Saved providers
- `portfolio_images`: Provider portfolio
- `availability`: Provider availability slots
- `payments`: Payment records for bookings
- `transactions`: Transaction history
- `notifications`: User notifications

## API Routes
- `GET/POST /api/auth/*`: Authentication endpoints
- `GET/PATCH /api/profile`: User profile management
- `GET /api/providers`: Browse providers with filters
- `GET/POST/PATCH/DELETE /api/services`: Service CRUD
- `GET/POST/PATCH /api/bookings`: Booking management
- `GET/POST /api/reviews`: Review system
- `GET/POST /api/conversations`: Messaging
- `GET/POST/DELETE /api/favorites`: Favorite providers
- `GET /api/dashboard/stats`: Dashboard statistics
- `GET /api/payments/:bookingId`: Payment records

## Design System
- Primary font: Inter
- Primary color: Blue (#007bff based)
- Trust-focused visual hierarchy
- Responsive layout with mobile support
- Dark mode support

## Development
- Run `npm run dev` to start the development server
- Run `npm run db:push` to sync database schema
- The app runs on port 5000

## Payment Model
Payments are handled offline/directly between providers and customers. The platform takes a 10% fee concept but does not process online payments.

## Recent Changes (December 2024)
- Initial project setup with full MVP implementation
- Replit Auth integration
- Complete frontend with landing, browse, booking, messaging pages
- Backend API with all core CRUD operations
- PostgreSQL database with Drizzle ORM
- Removed Stripe integration - payments now handled offline
- Focused platform on Bangalore market only
