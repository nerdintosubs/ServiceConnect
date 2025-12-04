# ServiceConnect Design Guidelines

## Design Approach
**Reference-Based Approach** drawing from trust-focused marketplaces (Airbnb, LinkedIn) with emphasis on safety, professionalism, and transparency. The platform requires a premium, trustworthy aesthetic that prioritizes user verification and secure interactions.

## Core Design Principles
1. **Trust & Safety First**: Visual hierarchy emphasizes verification badges, ratings, and safety features
2. **Dual User Experience**: Clear differentiation between service provider and customer interfaces
3. **Professional Credibility**: Clean, modern design that balances approachability with professionalism
4. **Transparency**: Pricing, availability, and verification status always visible

---

## Typography System

**Font Stack**: Inter (primary) from Google Fonts
- **Hero Headlines**: 3xl to 5xl, font-weight-700
- **Section Headers**: 2xl to 3xl, font-weight-600
- **Card Titles/Names**: lg to xl, font-weight-600
- **Body Text**: base (16px), font-weight-400, line-height-relaxed
- **Metadata/Labels**: sm, font-weight-500
- **Micro-text**: xs, font-weight-400

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16, 24**
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-24
- Card gaps: gap-6 to gap-8
- Element margins: mb-2, mb-4, mb-6

**Container Strategy**:
- Main content: max-w-7xl mx-auto
- Forms/focused content: max-w-2xl mx-auto
- Profile cards grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3

---

## Component Library

### Navigation
- **Sticky header** with subtle shadow on scroll
- Logo left, navigation center, user profile/auth right
- Clear "Switch to Provider" / "Switch to Customer" toggle for dual-role users
- Mobile: Hamburger menu with slide-out drawer

### Hero Section (Landing Page)
- **Full-width hero** with professional lifestyle image showing diverse women in creative/professional settings
- Image overlay with semi-transparent gradient for text readability
- Centered headline + subheadline + dual CTAs ("Get Started as Provider" / "Find Services")
- Height: 70vh to 80vh
- Buttons on hero: backdrop-blur-sm with subtle background

### Service Provider Cards
**Grid Layout**: 3 columns desktop, 2 tablet, 1 mobile
- Large square/portrait profile photo (aspect-ratio-3/4)
- Verification badge overlay (top-right corner of photo)
- Provider name + headline (e.g., "Professional Photographer")
- Star rating with review count
- Starting price badge
- Location indicator
- Hover: subtle elevation increase (shadow-md to shadow-lg)

### User Profiles (Full Page)
**Two-column layout** (desktop):
- Left: Profile photo, verification badges, stats, availability calendar
- Right: About section, services list, portfolio/gallery grid, reviews

### Booking Interface
- **Multi-step form** with progress indicator at top
- Service selection → Date/Time picker → Message → Review & Confirm
- Sticky sidebar showing booking summary with pricing breakdown
- Clear cancellation policy displayed

### Verification System
**Badge Components**:
- ID Verified badge (checkmark icon)
- Background Check badge (shield icon)
- Premium Member badge (star icon)
- Display prominently on cards and profiles with icons from Heroicons

### Review Cards
- 5-star rating display with filled/outlined stars
- Reviewer name + verified badge + date
- Review text with "Read more" expansion
- Service type indicator

### Messaging Interface
- **Split-pane design**: Conversation list left (1/3 width), active chat right (2/3 width)
- Message bubbles with sender/receiver differentiation
- Typing indicators
- Attachment support with preview thumbnails
- Booking context card pinned at top of relevant conversations

### Dashboards

**Provider Dashboard**:
- Stats cards row: Upcoming Bookings, Total Earnings, Average Rating, Response Time
- Upcoming appointments list
- Recent messages preview
- Quick actions: Update Availability, Edit Profile, View Analytics

**Customer Dashboard**:
- Upcoming bookings grid with service provider info
- Favorites list
- Booking history with "Rebook" and "Review" CTAs
- Recommended providers carousel

### Search & Filters
- **Top search bar** with autocomplete
- **Sidebar filters** (collapsible on mobile):
  - Service category checkboxes
  - Price range slider
  - Location radius
  - Availability date picker
  - Verification filters (only verified, background checked)
- Active filters displayed as removable chips below search

### Trust & Safety Elements
- Safety tips accordion on booking pages
- Report/Block buttons accessible but not prominent
- Emergency contact information in footer
- Privacy indicators (e.g., "Phone number hidden until booking confirmed")

---

## Images

**Hero Image**: Professional lifestyle photograph showing confident, diverse women in creative/business settings. Should convey empowerment, professionalism, and approachability. Dimensions: 1920x1080 minimum.

**Service Provider Photos**: High-quality portraits and portfolio images. Encourage professional headshots for profile pictures.

**Category Icons**: Use Heroicons for service category representations (camera for photography, calendar for meetings, etc.)

**Trust Badges**: Icon-based verification badges using Heroicons shield, check-circle, and star icons

---

## Page-Specific Layouts

### Landing Page Sections
1. Hero (with image as described)
2. How It Works (3-column process cards with numbered icons)
3. Featured Providers (carousel of top-rated provider cards)
4. Safety & Trust section (icon + text blocks highlighting verification)
5. Categories grid (6-8 service categories with representative images)
6. Testimonials (2-column layout with customer + provider testimonials)
7. CTA section (centered with dual signup buttons)

### Browse Services Page
- Filter sidebar + main grid layout
- Sort dropdown (top-right)
- Pagination or infinite scroll

### Individual Service Page
- Breadcrumb navigation
- Provider profile header
- Tabbed content: About, Services & Pricing, Portfolio, Reviews, Availability
- Sticky "Book Now" button

---

## Accessibility & Interaction
- Focus states with visible outlines
- Sufficient touch targets (min 44x44px)
- Clear error states on forms with red indicators
- Success confirmations with green check icons
- Loading states with skeleton screens for cards
- Keyboard navigation support throughout

---

## Mobile Considerations
- Bottom navigation bar for main sections (mobile only)
- Collapsible filters in modal overlay
- Simplified grid to single column
- Sticky "Book Now" footer button on service pages
- Touch-optimized calendar picker