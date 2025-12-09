import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SEO, generateOrganizationJsonLd, generateFAQJsonLd } from "@/components/seo";
import {
  Shield,
  Clock,
  MessageCircle,
  Star,
  CheckCircle,
  Coffee,
  Wine,
  Calendar,
  Plane,
  Lock,
  ArrowRight,
  Quote,
  Sparkles,
  MapPin,
} from "lucide-react";

const landingFaqs = [
  {
    question: "What is MeetMuse BLR?",
    answer: "MeetMuse BLR is Bangalore's exclusive companion platform connecting discerning clients with verified companions for sophisticated 1-on-1 experiences including coffee dates, dinner companions, event partners, and more."
  },
  {
    question: "Are companions on MeetMuse verified?",
    answer: "Yes, all companions undergo a thorough verification process to ensure authenticity and professionalism. Verified companions display a verification badge on their profiles."
  },
  {
    question: "How do bookings work?",
    answer: "Browse verified profiles, message your chosen companion through our chat-first system, agree on time, location and duration, then meet in person. Payments are handled directly between you and the companion."
  },
  {
    question: "Is MeetMuse BLR only for Bangalore?",
    answer: "Yes, MeetMuse BLR is exclusively focused on the Bangalore market, ensuring both companions and clients are local for genuine, reliable connections."
  }
];

const meetTypes = [
  { name: "Coffee Date", icon: Coffee, description: "Casual daytime connection", duration: "1-2 hrs" },
  { name: "Dinner Companion", icon: Wine, description: "Elegant evening company", duration: "2-3 hrs" },
  { name: "Private Meet", icon: Lock, description: "Discreet personal time", duration: "1-4 hrs" },
  { name: "Event Partner", icon: Calendar, description: "Social event companion", duration: "3-5 hrs" },
  { name: "Extended Escape", icon: Plane, description: "Half-day or full-day", duration: "4-12 hrs" },
];

const features = [
  {
    icon: Shield,
    title: "Verified & Discreet",
    description: "All companions are verified. Your privacy is our priority with end-to-end discretion.",
  },
  {
    icon: MessageCircle,
    title: "Chat First",
    description: "Connect through conversation before booking. Build comfort and set expectations.",
  },
  {
    icon: Clock,
    title: "Flexible Scheduling",
    description: "Book by the hour. Morning coffee to late-night dinner - your schedule, your choice.",
  },
];

const howItWorks = [
  {
    step: 1,
    title: "Browse Companions",
    description: "Explore verified profiles with photos, services, and hourly rates.",
  },
  {
    step: 2,
    title: "Start a Conversation",
    description: "Message your chosen companion. Discuss preferences and availability.",
  },
  {
    step: 3,
    title: "Book Your Meet",
    description: "Confirm time, location, and duration. Meet in person and enjoy.",
  },
];

const testimonials = [
  {
    quote: "Finally, a platform that prioritizes discretion and quality. The verification process gives me confidence.",
    author: "A. K.",
    role: "Regular Client",
    rating: 5,
  },
  {
    quote: "I set my own schedule and rates. The chat-first approach means I only meet clients I'm comfortable with.",
    author: "Priya S.",
    role: "Verified Companion",
    rating: 5,
  },
];

export default function Landing() {
  const combinedJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      generateOrganizationJsonLd(),
      generateFAQJsonLd(landingFaqs)
    ]
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO 
        title="Exclusive Companion Meets in Bangalore"
        description="Connect with verified, sophisticated companions for unforgettable 1-on-1 experiences in Bangalore. Coffee dates, dinner companions, event partners. Discreet and premium."
        keywords="companion bangalore, exclusive meets, verified companions, coffee date bangalore, dinner companion, event partner, premium companion service india"
        canonicalUrl="https://meetmuse.replit.app/"
        jsonLd={combinedJsonLd}
      />
      <Header />

      <main className="flex-1">
        <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950/90 to-rose-950/80" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-500/10 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />

          <div className="container relative z-10 mx-auto px-4 py-24 text-center">
            <Badge variant="secondary" className="mb-8 gap-2 bg-white/10 text-amber-200 backdrop-blur-md border-amber-500/20 px-4 py-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="uppercase tracking-wider text-xs font-medium">Bangalore's Exclusive Companion Platform</span>
            </Badge>

            <h1 className="mx-auto max-w-5xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl" data-testid="text-hero-title">
              <span className="font-serif italic">Exclusive</span> Connections.
              <br />
              <span className="text-rose-300">Discreet Encounters.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-lg text-rose-100/80 sm:text-xl leading-relaxed" data-testid="text-hero-subtitle">
              Where quality meets discretion. Connect with verified companions for 
              genuine 1-on-1 experiences in Bangalore.
            </p>

            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/browse">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-500 to-amber-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" data-testid="button-hero-browse">
                  Browse Companions
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/become-provider">
                <Button size="lg" variant="outline" className="gap-2 border-rose-200/30 bg-white/5 text-white backdrop-blur-md" data-testid="button-hero-become-companion">
                  Become a Companion
                </Button>
              </Link>
            </div>

            <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-rose-100/70">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                </div>
                <span className="text-sm font-medium">Verified Companions</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20">
                  <Lock className="h-4 w-4 text-amber-300" />
                </div>
                <span className="text-sm font-medium">100% Discreet</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20">
                  <MapPin className="h-4 w-4 text-rose-300" />
                </div>
                <span className="text-sm font-medium">Bangalore Only</span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 bg-background relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Why MeetMuse</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-features-title">
                Where <span className="font-serif italic text-primary">Quality</span> Meets Discretion
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                A curated experience built on trust, privacy, and genuine connection.
              </p>
            </div>

            <div className="mt-20 grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="text-center hover-elevate border-primary/10 bg-gradient-to-b from-card to-card/50" data-testid={`card-feature-${index}`}>
                  <CardContent className="pt-10 pb-8 px-8">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-amber-500/10 border border-primary/20">
                      <feature.icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="mt-3 text-muted-foreground leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background" />
          <div className="container relative mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">How It Works</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-how-it-works-title">
                Simple. <span className="font-serif italic text-primary">Discreet.</span> Memorable.
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Three steps to your next exclusive encounter.
              </p>
            </div>

            <div className="mt-20 grid gap-8 md:grid-cols-3">
              {howItWorks.map((step, index) => (
                <div key={index} className="relative text-center" data-testid={`step-${step.step}`}>
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-amber-600 text-xl font-bold text-white shadow-lg shadow-rose-500/30">
                    {step.step}
                  </div>
                  {index < howItWorks.length - 1 && (
                    <div className="absolute left-[calc(50%+2rem)] top-7 hidden h-0.5 w-[calc(100%-4rem)] bg-gradient-to-r from-primary/50 to-transparent md:block" />
                  )}
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="mt-3 text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-card">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Meet Types</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-categories-title">
                Choose <span className="font-serif italic text-primary">Your</span> Experience
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                From casual coffee to extended escapes - find what suits you.
              </p>
            </div>

            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {meetTypes.map((type, index) => (
                <Link href={`/browse?type=${type.name.toLowerCase().replace(' ', '-')}`} key={index}>
                  <Card className="group cursor-pointer hover-elevate border-primary/10 overflow-visible h-full" data-testid={`card-meet-type-${index}`}>
                    <CardContent className="flex flex-col items-center p-6 text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 via-amber-500/10 to-transparent border border-primary/20 group-hover:from-rose-500/30 transition-all duration-300">
                        <type.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-base font-semibold">{type.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">{type.description}</p>
                      <Badge variant="secondary" className="mt-3 text-xs">{type.duration}</Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-background relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">What They Say</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-testimonials-title">
                Trusted by <span className="font-serif italic text-primary">Many</span>
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Real experiences from our discreet community.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-2">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="relative border-primary/10 bg-gradient-to-br from-card via-card to-primary/5" data-testid={`card-testimonial-${index}`}>
                  <CardContent className="p-10">
                    <Quote className="absolute right-8 top-8 h-12 w-12 text-primary/10" />
                    <div className="flex gap-1 mb-6">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-lg italic text-muted-foreground leading-relaxed">"{testimonial.quote}"</p>
                    <div className="mt-8 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-rose-500 to-amber-600" />
                      <div>
                        <p className="font-semibold">{testimonial.author}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950 to-rose-950" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-6 bg-white/10 text-amber-200 border-amber-500/20 uppercase tracking-wider text-xs">
              Join MeetMuse
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl" data-testid="text-cta-title">
              Ready for <span className="font-serif italic text-rose-300">Exclusive</span> Encounters?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-rose-100/70 leading-relaxed">
              Join Bangalore's most discreet companion platform. Whether you're seeking connection or offering companionship.
            </p>
            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/browse">
                <Button size="lg" className="gap-2 bg-white text-slate-900 px-8" data-testid="button-cta-browse">
                  Find a Companion
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/become-provider">
                <Button size="lg" variant="outline" className="gap-2 border-rose-200/30 bg-white/5 text-white backdrop-blur-md" data-testid="button-cta-provider">
                  Become a Companion
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
