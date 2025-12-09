# MeetMuse BLR - Complete Platform Documentation

## Table of Contents
1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Database Schema](#database-schema)
6. [API Routes](#api-routes)
7. [Sample Data](#sample-data)
8. [Design System](#design-system)
9. [Setup & Deployment](#setup--deployment)
10. [Commands Reference](#commands-reference)

---

## Overview

**MeetMuse BLR** is an exclusive 1-on-1 companion meet platform targeting Bangalore, India. The platform connects verified companions with discerning clients for premium meet experiences including coffee dates, dinner companionship, private meets, event partnerships, and extended escapes.

### Key Highlights
- **Location**: Bangalore-exclusive platform
- **Authentication**: Secure login via Replit Auth (OpenID Connect)
- **Payments**: Direct/offline payment model (companion receives payment directly)
- **Verification**: Companion verification system for trust and safety
- **Design**: Premium noir luxe aesthetic with rose-gold/amber accents

---

## Features

### 1. User Authentication
- Secure login/signup via Replit Auth
- Session management with PostgreSQL storage
- Role-based access (Customer vs Provider)

### 2. User Types
| Type | Description |
|------|-------------|
| Customer | Clients looking to book companions |
| Provider | Companions offering meet services |
| Both | Users who can be both customer and provider |

### 3. Service Categories (5 Meet Types)

| Category | ID | Description | Icon | Starting Price |
|----------|-----|-------------|------|----------------|
| Coffee Date | cat-coffee | Casual daytime connection over coffee or brunch | coffee | Rs 2,499 |
| Dinner Companion | cat-dinner | Elegant evening company for dining experiences | wine | Rs 4,999 |
| Private Meet | cat-private | Discreet personal time in a private setting | lock | Rs 3,999 |
| Event Partner | cat-event | Social event companion for parties and gatherings | calendar | Rs 7,999 |
| Extended Escape | cat-extended | Half-day or full-day companion experience | plane | Rs 14,999 |

### 4. Companion Profiles
- Professional photos and portfolio gallery (4 images per companion)
- Bio, headline, and location information
- Verification badges for verified companions
- Service listings with pricing and duration
- Reviews and ratings from clients

### 5. Contact System
- WhatsApp quick contact button on all companion cards
- Phone number: 7068344125 (configured for all companions)
- Auto-formatting for Indian phone numbers (+91 prefix)

### 6. Browse & Discovery
- Category-based filtering
- Price range filtering
- Verified-only filter
- Location search
- Sort by: Recommended, Rating, Price, Newest

### 7. Booking System
- Service selection with duration and pricing
- Date/time scheduling
- Location specification
- Booking status tracking (pending, confirmed, completed, cancelled)

### 8. Messaging System
- Direct messaging between clients and companions
- Conversation threads
- Real-time message updates

### 9. Reviews & Ratings
- Post-booking reviews
- 5-star rating system
- Review display on provider profiles

### 10. Favorites
- Save favorite companions
- Quick access to preferred providers

---

## Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| Vite | Build tool and dev server |
| TailwindCSS | Utility-first styling |
| Shadcn/UI | Component library |
| Wouter | Client-side routing |
| TanStack Query | Data fetching and caching |
| Framer Motion | Animations |
| Lucide React | Icons |

### Backend
| Technology | Purpose |
|------------|---------|
| Express.js | Web server framework |
| TypeScript | Type-safe development |
| Drizzle ORM | Database ORM |
| PostgreSQL | Database |
| Passport.js | Authentication middleware |
| OpenID Client | Replit Auth integration |

### Infrastructure
| Service | Purpose |
|---------|---------|
| Replit | Hosting and deployment |
| Neon PostgreSQL | Database hosting |
| Replit Auth | Authentication provider |

---

## Project Structure

```
meetmuse-blr/
├── client/                     # Frontend React application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/            # Shadcn UI components
│   │   │   ├── header.tsx     # Site header
│   │   │   ├── footer.tsx     # Site footer
│   │   │   └── provider-card.tsx  # Companion card component
│   │   ├── hooks/             # Custom React hooks
│   │   │   └── useAuth.ts     # Authentication hook
│   │   ├── lib/               # Utility functions
│   │   │   └── queryClient.ts # TanStack Query setup
│   │   ├── pages/             # Page components
│   │   │   ├── landing.tsx    # Homepage
│   │   │   ├── browse.tsx     # Browse companions
│   │   │   ├── provider-profile.tsx  # Companion detail page
│   │   │   ├── bookings.tsx   # User bookings
│   │   │   ├── messages.tsx   # Messaging
│   │   │   ├── profile.tsx    # User profile
│   │   │   └── become-provider.tsx  # Companion signup
│   │   ├── App.tsx            # Main app component
│   │   └── index.css          # Global styles
│   └── index.html
├── server/                     # Backend Express server
│   ├── db.ts                  # Database connection
│   ├── replitAuth.ts          # Authentication setup
│   ├── routes.ts              # API routes
│   ├── storage.ts             # Database operations
│   ├── seed.ts                # Database seeding script
│   └── index.ts               # Server entry point
├── shared/                     # Shared code
│   └── schema.ts              # Drizzle database schema
├── design_guidelines.md        # Frontend design specifications
├── replit.md                  # Project configuration
└── DOCUMENTATION.md           # This file
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id VARCHAR PRIMARY KEY,
  email VARCHAR UNIQUE,
  first_name VARCHAR,
  last_name VARCHAR,
  profile_image_url TEXT,
  role VARCHAR DEFAULT 'customer',  -- 'customer', 'provider', 'both'
  bio TEXT,
  headline VARCHAR,
  location VARCHAR,
  phone VARCHAR,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_status VARCHAR DEFAULT 'pending',
  stripe_customer_id VARCHAR,
  stripe_account_id VARCHAR,
  stripe_account_status VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Service Categories Table
```sql
CREATE TABLE service_categories (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  icon VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Services Table
```sql
CREATE TABLE services (
  id VARCHAR PRIMARY KEY,
  provider_id VARCHAR REFERENCES users(id),
  title VARCHAR NOT NULL,
  description TEXT,
  price DECIMAL NOT NULL,
  duration INTEGER,  -- in minutes
  category_id VARCHAR REFERENCES service_categories(id),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id VARCHAR PRIMARY KEY,
  service_id VARCHAR REFERENCES services(id),
  customer_id VARCHAR REFERENCES users(id),
  provider_id VARCHAR REFERENCES users(id),
  scheduled_date DATE,
  scheduled_time TIME,
  duration INTEGER,
  total_price DECIMAL,
  status VARCHAR DEFAULT 'pending',
  location VARCHAR,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Reviews Table
```sql
CREATE TABLE reviews (
  id VARCHAR PRIMARY KEY,
  booking_id VARCHAR REFERENCES bookings(id),
  reviewer_id VARCHAR REFERENCES users(id),
  provider_id VARCHAR REFERENCES users(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Portfolio Images Table
```sql
CREATE TABLE portfolio_images (
  id VARCHAR PRIMARY KEY,
  provider_id VARCHAR REFERENCES users(id),
  image_url TEXT NOT NULL,
  caption VARCHAR,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Conversations & Messages Tables
```sql
CREATE TABLE conversations (
  id VARCHAR PRIMARY KEY,
  participant1_id VARCHAR REFERENCES users(id),
  participant2_id VARCHAR REFERENCES users(id),
  last_message_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE messages (
  id VARCHAR PRIMARY KEY,
  conversation_id VARCHAR REFERENCES conversations(id),
  sender_id VARCHAR REFERENCES users(id),
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Favorites Table
```sql
CREATE TABLE favorites (
  id VARCHAR PRIMARY KEY,
  user_id VARCHAR REFERENCES users(id),
  provider_id VARCHAR REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## API Routes

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/auth/login | Initiate login |
| GET | /api/auth/callback | OAuth callback |
| GET | /api/auth/logout | Logout user |
| GET | /api/auth/user | Get current user |

### Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/profile | Get user profile |
| PATCH | /api/profile | Update profile |

### Providers (Companions)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/providers | List all companions with filters |
| GET | /api/providers/:id | Get companion details |

### Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/services | List services |
| POST | /api/services | Create service |
| GET | /api/services/:id | Get service details |
| PATCH | /api/services/:id | Update service |
| DELETE | /api/services/:id | Delete service |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/bookings | List user bookings |
| POST | /api/bookings | Create booking |
| GET | /api/bookings/:id | Get booking details |
| PATCH | /api/bookings/:id | Update booking status |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reviews | List reviews |
| POST | /api/reviews | Create review |

### Conversations & Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/conversations | List conversations |
| POST | /api/conversations | Create conversation |
| GET | /api/conversations/:id/messages | Get messages |
| POST | /api/conversations/:id/messages | Send message |

### Favorites
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/favorites | List favorites |
| POST | /api/favorites | Add favorite |
| DELETE | /api/favorites/:id | Remove favorite |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard/stats | Get dashboard statistics |

---

## Sample Data

### Seeded Companions (5 Profiles)

| Name | ID | Specialty | Services | Verified | Phone |
|------|-----|-----------|----------|----------|-------|
| Velvet Muse | velvet-doorstep-spa-001 | Premium All-Round | 10 | Yes | 7068344125 |
| Ruby Starlight | companion-ruby-002 | Dinner & Events | 4 | Yes | 7068344125 |
| Maya Bloom | companion-maya-003 | Coffee Dates | 4 | Yes | 7068344125 |
| Aria Noir | companion-aria-004 | Private Meets | 4 | Yes | 7068344125 |
| Luna Grace | companion-luna-005 | Extended Escapes | 4 | Yes | 7068344125 |

### Service Pricing Summary

| Service Type | Price Range | Duration Range |
|--------------|-------------|----------------|
| Coffee Date | Rs 2,499 - Rs 3,499 | 90 - 150 min |
| Dinner Companion | Rs 4,499 - Rs 7,999 | 180 - 240 min |
| Private Meet | Rs 3,999 - Rs 14,999 | 60 - 240 min |
| Event Partner | Rs 7,999 - Rs 9,999 | 300 - 360 min |
| Extended Escape | Rs 14,999 - Rs 39,999 | 360 - 1440 min |

### Portfolio Images
Each companion has 4 professional portfolio images stored in the `portfolio_images` table.

---

## Design System

### Theme
- **Style**: Noir luxe with rose-gold/amber accents
- **Mode**: Dark mode only (primary theme)
- **Mood**: Sophisticated, discreet, premium

### Colors (HSL Format)
```css
--primary: 350 70% 50%;        /* Rose-gold */
--primary-foreground: 0 0% 100%;
--secondary: 30 60% 50%;       /* Amber */
--background: 0 0% 7%;         /* Near black */
--foreground: 0 0% 95%;        /* Off-white */
--card: 0 0% 10%;              /* Dark gray */
--accent: 350 50% 40%;         /* Muted rose */
```

### Typography
- **Headlines**: Playfair Display (serif)
- **Body**: Inter (sans-serif)

### Components
- Shadcn/UI component library
- Custom provider cards with glassmorphism effects
- Gradient accents on CTAs
- Verified badges with checkmark icons

---

## Setup & Deployment

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Replit account (for auth)

### Environment Variables
```env
DATABASE_URL=postgresql://...
REPLIT_DOMAINS=your-app.replit.app
REPL_ID=your-repl-id
```

### Initial Setup
```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Seed sample data
npx tsx server/seed.ts

# Start development server
npm run dev
```

### Database Reset
```bash
# Re-push schema and re-seed
npm run db:push
npx tsx server/seed.ts
```

---

## Commands Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 5000) |
| `npm run build` | Build for production |
| `npm run db:push` | Push Drizzle schema to database |
| `npm run db:push --force` | Force push schema (use with caution) |
| `npx tsx server/seed.ts` | Seed database with sample data |
| `npx drizzle-kit studio` | Open Drizzle Studio for DB management |

---

## Payment Model

MeetMuse BLR uses a **direct payment model**:
- Clients pay companions directly (cash/UPI/bank transfer)
- Platform conceptually takes 10% fee
- No online payment processing through the platform
- Companions keep 90% of service fees

---

## Security Features

1. **Authentication**: Secure OAuth via Replit Auth
2. **Session Management**: PostgreSQL-backed sessions
3. **Verification System**: Companion identity verification
4. **Data Protection**: Encrypted database connections
5. **Input Validation**: Zod schema validation on all inputs

---

## Future Enhancements (Planned)

- [ ] In-app payment processing
- [ ] Video verification for companions
- [ ] Availability calendar
- [ ] Push notifications
- [ ] Mobile app (React Native)
- [ ] Advanced matching algorithm
- [ ] Subscription plans for companions

---

## Support & Contact

For technical support or questions about the platform:
- WhatsApp: +91 7068344125
- Location: Bangalore, India

---

*Last Updated: December 2024*
*Version: 1.0.0*
