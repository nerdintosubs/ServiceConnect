# ServiceConnect Design Guidelines

## Brand Vision
**Women-Centric, Bold & Empowering** - A premium marketplace celebrating confident, empowered women service providers. The aesthetic is edgy yet elegant, sensuous yet professional - evoking luxury, autonomy, and sophistication through jewel-tone colors, dramatic gradients, and refined typography.

## Core Design Principles
1. **Empowerment First**: Visual language celebrates feminine strength, independence, and confidence
2. **Sensuous Elegance**: Bold colors, dramatic lighting effects, and luxurious textures without being explicit
3. **Trust Through Sophistication**: Premium aesthetic builds credibility through refined design
4. **Inclusive Representation**: Diverse women in creative, powerful, artistic settings

---

## Color System (Jewel-Tone Palette)

### Primary Colors
- **Deep Plum (Primary)**: HSL 330 70% 40% - Rich, confident, feminine
- **Rose Gold Accent**: HSL 12 50% 70% - Warm, luxurious highlights
- **Champagne**: HSL 35 40% 90% - Soft, elegant backgrounds

### Supporting Colors
- **Noir**: HSL 260 20% 10% - Deep, dramatic backgrounds
- **Midnight Purple**: HSL 280 40% 20% - Card backgrounds, overlays
- **Blush Pink**: HSL 350 60% 85% - Subtle accents, hover states
- **Gold Shimmer**: HSL 45 80% 60% - Premium badges, highlights

### Gradient Treatments
- **Hero Gradient**: from-rose-900/90 via-purple-900/80 to-slate-950
- **Card Accent**: from-pink-500/20 to-purple-600/20
- **CTA Glow**: from-rose-500 to-fuchsia-600
- **Sensuous Overlay**: bg-gradient-to-br from-black/60 via-purple-950/40 to-rose-950/30

---

## Typography System

### Display Font
**Playfair Display** (serif) for hero headlines - elegant, editorial, sensuous
- Hero Headlines: 4xl to 6xl, font-weight-700, italic for emphasis
- Feature Titles: 2xl to 3xl, font-weight-600

### Body Font  
**Inter** (sans-serif) for readability
- Section Headers: xl to 2xl, font-weight-600, tracking-tight
- Body Text: base (16px), font-weight-400
- Labels/Metadata: sm, font-weight-500, uppercase tracking-wide
- Micro-text: xs, font-weight-400

### Typography Effects
- Use italics for emotional emphasis in headlines
- Uppercase with letter-spacing for badges and labels
- Mix serif display with sans-serif body for contrast

---

## Visual Elements

### Gradients & Overlays
- Dark washes on images for text readability
- Subtle gradient borders on cards
- Glassmorphism effects: backdrop-blur-xl with bg-white/5 or bg-black/20
- Rose/purple glow effects on hover

### Shadows & Depth
- Soft shadows with purple/rose tint: shadow-xl shadow-purple-500/10
- Glow effects on CTAs: shadow-lg shadow-rose-500/30
- Elevated cards with subtle luminance

### Imagery Direction
- **Style**: Cinematic, high-contrast, chiaroscuro lighting
- **Subjects**: Confident, diverse women in luxurious/artistic settings
- **Mood**: Empowering, mysterious, sophisticated
- **Treatment**: Dark overlays, warm highlights, selective color grading
- Avoid: Clinical/corporate imagery, overly casual photos

---

## Component Styling

### Navigation
- Transparent to solid on scroll
- Logo in rose/gold gradient text
- Hover states with subtle glow underlines
- CTA button: Gradient fill with glow effect

### Hero Sections
- Full-bleed imagery with dramatic dark gradient overlay
- Large serif headline with italic flourishes
- Centered layout with ample breathing room
- Glass-effect CTA buttons with backdrop blur

### Cards (Provider/Service)
- Dark card backgrounds (bg-card with noir undertones)
- Subtle gradient border on hover
- Rose glow verification badges
- Photo overlays with vignette effect
- Rounded corners: rounded-xl

### Buttons
- **Primary**: Gradient from rose to fuchsia, glow shadow
- **Secondary**: Glass effect with border
- **Ghost**: Subtle hover glow, no fill
- All buttons: rounded-full or rounded-lg, comfortable padding

### Verification Badges
- Rose gold background with dark text
- Subtle shimmer/glow effect
- Premium feel with icon + label

### Form Elements
- Dark input backgrounds
- Rose/purple focus rings
- Floating labels with elegant transitions

---

## Page-Specific Guidelines

### Landing Page
- Dramatic hero with empowering imagery
- Dark gradient sections alternating with lighter content
- Feature sections with icon highlights in rose/gold
- Testimonials with elegant card styling
- Bold CTA section with gradient background

### Become a Provider Page
- Empowerment-focused messaging
- Benefits highlighted with jewel-tone icons
- Step-by-step process with numbered gradient circles
- Earnings showcase with bold typography
- Strong call-to-action with confident language

### Provider Profiles
- Large hero image with dark overlay
- Elegant name display with serif typography
- Portfolio grid with hover zoom effects
- Reviews with rose accent styling

### Browse/Search
- Dark filter sidebar with glowing active states
- Provider cards with consistent dark aesthetic
- Category chips with gradient fills

### Messaging
- Dark chat canvas (noir background)
- Sender bubbles: Gradient rose to purple
- Receiver bubbles: Dark glass effect
- Elegant timestamps with muted styling

---

## Interaction & Animation

### Hover Effects
- Subtle glow increase
- Gentle scale (1.02 max)
- Color temperature shift toward warmer tones
- Never change layout on hover

### Transitions
- Smooth, elegant timing: 200-300ms ease-out
- Fade effects for overlays
- Subtle parallax on hero sections

### Focus States
- Rose-tinted focus rings
- High contrast for accessibility
- Visible but elegant

---

## Accessibility

- Maintain WCAG AA contrast ratios
- Focus states clearly visible
- Touch targets min 44x44px
- Dark theme is primary, light theme optional
- Screen reader friendly labels

---

## Responsive Design

- Mobile-first approach
- Single column on mobile
- Preserved dramatic aesthetic on all sizes
- Touch-optimized interactions
- Collapsible navigation with hamburger menu
