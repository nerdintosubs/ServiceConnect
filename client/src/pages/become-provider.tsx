import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import type { User } from "@shared/schema";
import { 
  Shield, 
  DollarSign, 
  Calendar, 
  Users, 
  Star, 
  Clock, 
  CheckCircle,
  ArrowRight,
  Loader2,
  CreditCard
} from "lucide-react";
import { Footer } from "@/components/footer";

const benefits = [
  {
    icon: DollarSign,
    title: "Earn on Your Terms",
    description: "Set your own prices and keep 90% of every booking. Get paid directly to your bank account."
  },
  {
    icon: Calendar,
    title: "Flexible Scheduling",
    description: "Control your availability. Work when it suits you with our easy-to-use calendar system."
  },
  {
    icon: Shield,
    title: "Safe & Secure",
    description: "Verified customers, secure messaging, and safety features designed to protect you."
  },
  {
    icon: Users,
    title: "Grow Your Client Base",
    description: "Reach new customers looking for your unique services through our platform."
  },
  {
    icon: Star,
    title: "Build Your Reputation",
    description: "Collect reviews and ratings to showcase your expertise and attract more bookings."
  },
  {
    icon: Clock,
    title: "Save Time",
    description: "Automated booking management, reminders, and payment processing handles the admin work."
  }
];

const steps = [
  {
    step: 1,
    title: "Create Your Profile",
    description: "Sign up and complete your provider profile with your bio, skills, and portfolio."
  },
  {
    step: 2,
    title: "Set Up Payments",
    description: "Connect your bank account through Stripe to receive secure, direct payments."
  },
  {
    step: 3,
    title: "List Your Services",
    description: "Add your services with descriptions, pricing, and availability."
  },
  {
    step: 4,
    title: "Start Earning",
    description: "Accept bookings from verified customers and build your business."
  }
];

export default function BecomeProvider() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: profile } = useQuery<User>({
    queryKey: ["/api/profile"],
    enabled: !!user,
  });

  const convertToProvider = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", "/api/profile", { role: "provider" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome to ServiceConnect!",
        description: "Your provider account is now active. Let's set up your profile.",
      });
      setLocation("/profile?tab=settings");
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to convert account. Please try again.",
      });
    },
  });

  const isProvider = profile?.role === "provider";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 flex h-16 items-center justify-between gap-4">
          <Link href="/">
            <span className="text-xl font-bold text-foreground" data-testid="link-logo">
              ServiceConnect
            </span>
          </Link>
          <div className="flex items-center gap-4">
            {!user ? (
              <a href="/api/login">
                <Button data-testid="button-login">Sign In</Button>
              </a>
            ) : (
              <Link href="/dashboard">
                <Button variant="outline" data-testid="button-dashboard">Dashboard</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-20 bg-gradient-to-b from-primary/10 to-background">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="text-hero-title">
              Share Your Talents,<br />
              <span className="text-primary">Earn on Your Terms</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground" data-testid="text-hero-description">
              Join our community of empowered service providers. Set your own schedule, 
              prices, and connect with customers who value your expertise.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {authLoading ? (
                <Button size="lg" disabled>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </Button>
              ) : !user ? (
                <a href="/api/login">
                  <Button size="lg" className="gap-2" data-testid="button-get-started">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              ) : isProvider ? (
                <Link href="/profile?tab=settings">
                  <Button size="lg" className="gap-2" data-testid="button-manage-profile">
                    Manage Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gap-2" 
                  onClick={() => convertToProvider.mutate()}
                  disabled={convertToProvider.isPending}
                  data-testid="button-become-provider"
                >
                  {convertToProvider.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Converting...
                    </>
                  ) : (
                    <>
                      Become a Provider Now
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
            {isProvider && (
              <p className="mt-4 text-sm text-muted-foreground">
                You're already a provider! Visit your profile to manage your services.
              </p>
            )}
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight" data-testid="text-benefits-title">
                Why Become a Provider?
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Everything you need to build and grow your service business.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {benefits.map((benefit, index) => (
                <Card key={index} className="relative overflow-visible" data-testid={`card-benefit-${index}`}>
                  <CardContent className="pt-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <benefit.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold">{benefit.title}</h3>
                    <p className="mt-2 text-muted-foreground">{benefit.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight" data-testid="text-how-it-works-title">
                How It Works
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Get started in just a few simple steps.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={index} className="relative text-center" data-testid={`step-${step.step}`}>
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold">
                    {step.step}
                  </div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4">
            <Card className="overflow-hidden" data-testid="card-earnings">
              <div className="grid md:grid-cols-2">
                <CardContent className="p-8 md:p-12">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="h-6 w-6 text-primary" />
                    <span className="text-sm font-medium text-primary">Transparent Pricing</span>
                  </div>
                  <CardTitle className="text-2xl md:text-3xl mb-4">
                    Keep 90% of Every Booking
                  </CardTitle>
                  <CardDescription className="text-base mb-6">
                    We only take a 10% platform fee to cover payment processing, customer support, 
                    and platform maintenance. You keep the rest with direct deposits to your bank.
                  </CardDescription>
                  <ul className="space-y-3">
                    {[
                      "No monthly fees or hidden charges",
                      "Secure payment processing via Stripe",
                      "Weekly automatic payouts",
                      "Clear earnings dashboard"
                    ].map((item, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-8 md:p-12 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl md:text-7xl font-bold text-primary">90%</div>
                    <div className="mt-2 text-lg text-muted-foreground">Your earnings</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl" data-testid="text-cta-title">
              Ready to Start Your Journey?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-primary-foreground/80">
              Join hundreds of service providers who are building successful businesses on ServiceConnect.
            </p>
            <div className="mt-10">
              {authLoading ? (
                <Button size="lg" variant="secondary" disabled>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </Button>
              ) : !user ? (
                <a href="/api/login">
                  <Button size="lg" variant="secondary" className="gap-2" data-testid="button-cta-signup">
                    Sign Up Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              ) : isProvider ? (
                <Link href="/profile">
                  <Button size="lg" variant="secondary" className="gap-2" data-testid="button-cta-profile">
                    Go to Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  variant="secondary"
                  className="gap-2" 
                  onClick={() => convertToProvider.mutate()}
                  disabled={convertToProvider.isPending}
                  data-testid="button-cta-convert"
                >
                  {convertToProvider.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Converting...
                    </>
                  ) : (
                    <>
                      Become a Provider
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
