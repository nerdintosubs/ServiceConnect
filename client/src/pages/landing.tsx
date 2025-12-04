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
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={heroImage}
              alt="Women professionals"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
          </div>

          <div className="container relative z-10 mx-auto px-4 py-24 text-center">
            <Badge variant="secondary" className="mb-6 gap-2 bg-white/10 text-white backdrop-blur-sm border-white/20">
              <Sparkles className="h-3 w-3" />
              Empowering Women Service Providers
            </Badge>

            <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl" data-testid="text-hero-title">
              Connect with Trusted Service Providers
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-white/80 sm:text-xl" data-testid="text-hero-subtitle">
              A secure marketplace where women professionals offer personalized services with transparency, safety, and fair compensation at the core.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href="/api/login">
                <Button size="lg" className="gap-2 bg-white text-black hover:bg-white/90" data-testid="button-hero-get-started">
                  Get Started as Provider
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="gap-2 border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20" data-testid="button-hero-browse">
                  Find Services
                </Button>
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-white/70">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span>Verified Providers</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-400" />
                <span>Secure Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-400" />
                <span>Trusted Community</span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-features-title">
                Why Choose ServiceConnect?
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Built with safety, transparency, and empowerment at its core.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="text-center hover-elevate" data-testid={`card-feature-${index}`}>
                  <CardContent className="pt-8 pb-6 px-6">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                      <feature.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-card">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-how-it-works-title">
                How It Works
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Getting started is simple. Join thousands of service providers today.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              {howItWorks.map((step, index) => (
                <div key={index} className="relative text-center" data-testid={`step-${step.step}`}>
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                    {step.step}
                  </div>
                  {index < howItWorks.length - 1 && (
                    <div className="absolute left-[calc(50%+2rem)] top-6 hidden h-0.5 w-[calc(100%-4rem)] bg-border md:block" />
                  )}
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-categories-title">
                Explore Service Categories
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Find the perfect service provider for your needs.
              </p>
            </div>

            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Link href={`/browse?category=${category.name.toLowerCase()}`} key={index}>
                  <Card className="group cursor-pointer hover-elevate" data-testid={`card-category-${index}`}>
                    <CardContent className="flex flex-col items-center p-6 text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <category.icon className="h-8 w-8 text-primary" />
                      </div>
                      <h3 className="text-lg font-semibold">{category.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-card">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-testimonials-title">
                What Our Community Says
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Join thousands of satisfied service providers and customers.
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-2">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="relative" data-testid={`card-testimonial-${index}`}>
                  <CardContent className="p-8">
                    <Quote className="absolute right-6 top-6 h-8 w-8 text-muted-foreground/20" />
                    <div className="flex gap-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-lg italic text-muted-foreground">"{testimonial.quote}"</p>
                    <div className="mt-6">
                      <p className="font-semibold">{testimonial.author}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-cta-title">
              Ready to Get Started?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-primary-foreground/80">
              Join our community of empowered service providers and satisfied customers.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href="/api/login">
                <Button size="lg" variant="secondary" className="gap-2" data-testid="button-cta-provider">
                  Become a Provider
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="gap-2 border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20" data-testid="button-cta-browse">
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
