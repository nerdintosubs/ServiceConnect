import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import heroImage from "@assets/generated_images/diverse_women_professionals_lifestyle.png";
import {
  Shield,
  Users,
  DollarSign,
  Star,
  CheckCircle,
  Camera,
  Calendar,
  Palette,
  Sparkles,
  Heart,
  ArrowRight,
  Quote,
  Crown,
} from "lucide-react";

const categories = [
  { name: "Photography", icon: Camera, description: "Professional photo sessions" },
  { name: "Private Meetings", icon: Calendar, description: "One-on-one consultations" },
  { name: "Creative Services", icon: Palette, description: "Design and art services" },
  { name: "Wellness", icon: Sparkles, description: "Health and wellness sessions" },
];

const features = [
  {
    icon: Shield,
    title: "Safe & Secure",
    description: "Verified users, secure payments, and privacy-first design to ensure your safety.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Reviews, ratings, and transparent profiles build trust and foster connections.",
  },
  {
    icon: DollarSign,
    title: "Fair Compensation",
    description: "Set your own prices with transparent fees. You keep what you earn.",
  },
];

const howItWorks = [
  {
    step: 1,
    title: "Create Your Profile",
    description: "Sign up and showcase your services, portfolio, and availability.",
  },
  {
    step: 2,
    title: "Connect with Customers",
    description: "Receive booking requests and communicate through our secure platform.",
  },
  {
    step: 3,
    title: "Deliver & Earn",
    description: "Provide your services and receive payment directly to your account.",
  },
];

const testimonials = [
  {
    quote: "ServiceConnect has transformed how I run my photography business. The platform is intuitive and my bookings have increased significantly.",
    author: "Sarah M.",
    role: "Portrait Photographer",
    rating: 5,
  },
  {
    quote: "I feel safe and empowered. The verification system gives me peace of mind when meeting new clients.",
    author: "Emma L.",
    role: "Wellness Coach",
    rating: 5,
  },
];

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1">
        <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={heroImage}
              alt="Empowered women professionals"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-rose-950/90 via-purple-950/80 to-slate-950/95" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </div>

          <div className="container relative z-10 mx-auto px-4 py-24 text-center">
            <Badge variant="secondary" className="mb-8 gap-2 bg-white/10 text-rose-100 backdrop-blur-md border-rose-300/20 px-4 py-2">
              <Crown className="h-4 w-4 text-rose-300" />
              <span className="uppercase tracking-wider text-xs font-medium">Bangalore's Premier Service Platform</span>
            </Badge>

            <h1 className="mx-auto max-w-5xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl" data-testid="text-hero-title">
              <span className="font-serif italic">Elevate</span> Your Craft.
              <br />
              <span className="text-rose-200">Own Your Success.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-lg text-rose-100/90 sm:text-xl leading-relaxed" data-testid="text-hero-subtitle">
              Bangalore's trusted marketplace where talented women connect with clients seeking personalized services. 
              Safety, transparency, and empowerment at every step.
            </p>

            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href="/api/login">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-500 to-fuchsia-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" data-testid="button-hero-get-started">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="gap-2 border-rose-200/30 bg-white/5 text-white backdrop-blur-md" data-testid="button-hero-browse">
                  Discover Providers
                </Button>
              </Link>
            </div>

            <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-rose-100/80">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20">
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                </div>
                <span className="text-sm font-medium">Verified Providers</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500/20">
                  <Shield className="h-4 w-4 text-purple-300" />
                </div>
                <span className="text-sm font-medium">Secure Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20">
                  <Heart className="h-4 w-4 text-rose-300" />
                </div>
                <span className="text-sm font-medium">Trusted Community</span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 bg-background relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Why Choose Us</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-features-title">
                Built for <span className="font-serif italic text-primary">Ambitious</span> Women
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Safety, transparency, and empowerment are woven into every feature we build.
              </p>
            </div>

            <div className="mt-20 grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="text-center hover-elevate border-primary/10 bg-gradient-to-b from-card to-card/50" data-testid={`card-feature-${index}`}>
                  <CardContent className="pt-10 pb-8 px-8">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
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
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Simple Process</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-how-it-works-title">
                Your Path to <span className="font-serif italic text-primary">Success</span>
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Getting started is simple. Join Bangalore's thriving provider community today.
              </p>
            </div>

            <div className="mt-20 grid gap-8 md:grid-cols-3">
              {howItWorks.map((step, index) => (
                <div key={index} className="relative text-center" data-testid={`step-${step.step}`}>
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-fuchsia-600 text-xl font-bold text-white shadow-lg shadow-primary/30">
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
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Categories</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-categories-title">
                Explore <span className="font-serif italic text-primary">Your</span> Services
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Find the perfect service provider for your needs.
              </p>
            </div>

            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Link href={`/browse?category=${category.name.toLowerCase()}`} key={index}>
                  <Card className="group cursor-pointer hover-elevate border-primary/10 overflow-visible" data-testid={`card-category-${index}`}>
                    <CardContent className="flex flex-col items-center p-8 text-center">
                      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 group-hover:from-primary/30 transition-all duration-300">
                        <category.icon className="h-10 w-10 text-primary" />
                      </div>
                      <h3 className="text-lg font-semibold">{category.name}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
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
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Testimonials</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-testimonials-title">
                Voices of <span className="font-serif italic text-primary">Empowerment</span>
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Join thousands of satisfied service providers and customers.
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
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-fuchsia-600" />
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
          <div className="absolute inset-0 bg-gradient-to-br from-rose-900 via-purple-900 to-slate-900" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-500/20 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-6 bg-white/10 text-rose-100 border-rose-300/20 uppercase tracking-wider text-xs">
              Join Today
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl" data-testid="text-cta-title">
              Ready to <span className="font-serif italic text-rose-200">Transform</span> Your Career?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-rose-100/80 leading-relaxed">
              Join Bangalore's community of empowered women who are building thriving businesses on their own terms.
            </p>
            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/become-provider">
                <Button size="lg" className="gap-2 bg-white text-rose-900 px-8" data-testid="button-cta-provider">
                  Become a Provider
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="gap-2 border-rose-200/30 bg-white/5 text-white backdrop-blur-md" data-testid="button-cta-browse">
                  Browse Services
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
