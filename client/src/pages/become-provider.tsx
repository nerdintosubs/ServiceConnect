import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  CreditCard,
  Crown,
  Sparkles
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
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 flex h-16 items-center justify-between gap-4">
          <Link href="/">
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-fuchsia-600 bg-clip-text text-transparent" data-testid="link-logo">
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
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-900/90 via-purple-900/80 to-slate-900/95" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-500/10 via-transparent to-transparent" />
          
          <div className="container relative mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-8 gap-2 bg-white/10 text-rose-100 backdrop-blur-md border-rose-300/20 px-4 py-2">
              <Crown className="h-4 w-4 text-rose-300" />
              <span className="uppercase tracking-wider text-xs font-medium">For Ambitious Women</span>
            </Badge>
            
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl" data-testid="text-hero-title">
              <span className="font-serif italic">Unleash</span> Your Potential.
              <br />
              <span className="text-rose-200">Build Your Empire.</span>
            </h1>
            
            <p className="mx-auto mt-8 max-w-2xl text-lg text-rose-100/90 leading-relaxed" data-testid="text-hero-description">
              Join our exclusive community of empowered service providers. 
              Set your own schedule, your own prices, and connect with clients who truly value your expertise.
            </p>
            
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              {authLoading ? (
                <Button size="lg" disabled className="bg-white/20 text-white">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </Button>
              ) : !user ? (
                <a href="/api/login">
                  <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-500 to-fuchsia-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" data-testid="button-get-started">
                    Begin Your Journey
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              ) : isProvider ? (
                <Link href="/profile?tab=settings">
                  <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-500 to-fuchsia-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" data-testid="button-manage-profile">
                    Manage Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gap-2 bg-gradient-to-r from-rose-500 to-fuchsia-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" 
                  onClick={() => convertToProvider.mutate()}
                  disabled={convertToProvider.isPending}
                  data-testid="button-become-provider"
                >
                  {convertToProvider.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Activating...
                    </>
                  ) : (
                    <>
                      Claim Your Space
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
            {isProvider && (
              <p className="mt-6 text-sm text-rose-200/70">
                You're already a provider! Visit your profile to manage your services.
              </p>
            )}
          </div>
        </section>

        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4">
            <div className="text-center mb-16">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Benefits</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-benefits-title">
                Why <span className="font-serif italic text-primary">Powerful</span> Women Choose Us
              </h2>
              <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to build and grow your service business on your own terms.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {benefits.map((benefit, index) => (
                <Card key={index} className="relative overflow-visible border-primary/10 bg-gradient-to-b from-card to-card/50 hover-elevate" data-testid={`card-benefit-${index}`}>
                  <CardContent className="pt-8 pb-6 px-6">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                      <benefit.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">{benefit.title}</h3>
                    <p className="mt-3 text-muted-foreground leading-relaxed">{benefit.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background" />
          <div className="container relative mx-auto px-4">
            <div className="text-center mb-16">
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">Simple Process</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-how-it-works-title">
                Your Path to <span className="font-serif italic text-primary">Freedom</span>
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Get started in just a few simple steps.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={index} className="relative text-center" data-testid={`step-${step.step}`}>
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-fuchsia-600 text-white text-2xl font-bold shadow-lg shadow-primary/30">
                    {step.step}
                  </div>
                  {index < steps.length - 1 && (
                    <div className="absolute left-[calc(50%+2.5rem)] top-8 hidden h-0.5 w-[calc(100%-5rem)] bg-gradient-to-r from-primary/50 to-transparent lg:block" />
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
            <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-card via-card to-primary/5" data-testid="card-earnings">
              <div className="grid md:grid-cols-2">
                <CardContent className="p-10 md:p-14">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                      <CreditCard className="h-5 w-5 text-primary" />
                    </div>
                    <Badge variant="secondary" className="uppercase tracking-wider text-xs">Transparent Pricing</Badge>
                  </div>
                  <CardTitle className="text-3xl md:text-4xl mb-6 leading-tight">
                    Keep <span className="font-serif italic text-primary">90%</span> of Every Booking
                  </CardTitle>
                  <CardDescription className="text-base mb-8 leading-relaxed">
                    We only take a 10% platform fee to cover payment processing, customer support, 
                    and platform maintenance. You keep the rest with direct deposits to your bank.
                  </CardDescription>
                  <ul className="space-y-4">
                    {[
                      "No monthly fees or hidden charges",
                      "Secure payment processing via Stripe",
                      "Weekly automatic payouts",
                      "Clear earnings dashboard"
                    ].map((item, index) => (
                      <li key={index} className="flex items-center gap-4">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20">
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                        </div>
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <div className="bg-gradient-to-br from-rose-900/80 via-purple-900/70 to-primary/60 p-10 md:p-14 flex items-center justify-center">
                  <div className="text-center">
                    <Sparkles className="h-10 w-10 text-rose-200 mx-auto mb-4" />
                    <div className="text-7xl md:text-8xl font-bold text-white">90%</div>
                    <div className="mt-4 text-lg text-rose-100/80">Your earnings, your success</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-900 via-purple-900 to-slate-900" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-rose-500/20 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-6 bg-white/10 text-rose-100 border-rose-300/20 uppercase tracking-wider text-xs">
              Take the Leap
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl" data-testid="text-cta-title">
              Ready to <span className="font-serif italic text-rose-200">Own</span> Your Future?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-rose-100/80 leading-relaxed">
              Join hundreds of ambitious women who are building thriving businesses on their own terms.
            </p>
            <div className="mt-12">
              {authLoading ? (
                <Button size="lg" disabled className="bg-white/20 text-white">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </Button>
              ) : !user ? (
                <a href="/api/login">
                  <Button size="lg" className="gap-2 bg-white text-rose-900 px-10" data-testid="button-cta-signup">
                    Sign Up Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              ) : isProvider ? (
                <Link href="/profile">
                  <Button size="lg" className="gap-2 bg-white text-rose-900 px-10" data-testid="button-cta-profile">
                    Go to Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gap-2 bg-white text-rose-900 px-10" 
                  onClick={() => convertToProvider.mutate()}
                  disabled={convertToProvider.isPending}
                  data-testid="button-cta-convert"
                >
                  {convertToProvider.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Activating...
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
