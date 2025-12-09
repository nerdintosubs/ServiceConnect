import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { SEO, generateBreadcrumbJsonLd } from "@/components/seo";
import type { User } from "@shared/schema";
import { 
  Shield, 
  DollarSign, 
  Calendar, 
  MessageCircle, 
  Star, 
  Clock, 
  CheckCircle,
  ArrowRight,
  Loader2,
  Lock,
  Crown,
  Sparkles,
  Users
} from "lucide-react";
import { Footer } from "@/components/footer";

const benefits = [
  {
    icon: DollarSign,
    title: "Premium Earnings",
    description: "Set your own hourly rates and keep 90% of every booking. Get paid directly."
  },
  {
    icon: Calendar,
    title: "Your Schedule",
    description: "Accept meets when it suits you. Full control over your availability and bookings."
  },
  {
    icon: Shield,
    title: "Verified Clients",
    description: "All clients are verified. Chat first before accepting any booking request."
  },
  {
    icon: MessageCircle,
    title: "Chat First",
    description: "Connect through conversation before meeting. Build comfort and set expectations."
  },
  {
    icon: Lock,
    title: "Complete Discretion",
    description: "Your privacy is paramount. Discreet platform with end-to-end privacy features."
  },
  {
    icon: Star,
    title: "Build Reputation",
    description: "Collect reviews to showcase quality and attract premium clients."
  }
];

const steps = [
  {
    step: 1,
    title: "Create Your Profile",
    description: "Sign up with photos, bio, and your meet offerings with hourly rates."
  },
  {
    step: 2,
    title: "Get Verified",
    description: "Complete our quick verification process for trust and visibility."
  },
  {
    step: 3,
    title: "Chat & Connect",
    description: "Receive requests, chat with clients, and accept meets you're comfortable with."
  },
  {
    step: 4,
    title: "Meet & Earn",
    description: "Provide quality experiences and build your client base in Bangalore."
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
        title: "Welcome to MeetMuse!",
        description: "Your companion profile is now active. Let's set it up.",
      });
      setLocation("/profile?tab=settings");
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to activate profile. Please try again.",
      });
    },
  });

  const isProvider = profile?.role === "provider";

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: "Home", url: "https://meetmuse.replit.app/" },
    { name: "Become a Companion", url: "https://meetmuse.replit.app/become-companion" }
  ]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO 
        title="Become a Companion - Earn on Your Terms"
        description="Join Bangalore's most exclusive companion platform. Set your own rates, control your schedule, and connect with verified clients. Apply today and start earning."
        keywords="become companion bangalore, companion jobs bangalore, earn as companion, flexible companion work, verified companion platform"
        canonicalUrl="https://meetmuse.replit.app/become-companion"
        jsonLd={breadcrumbJsonLd}
      />
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 flex h-16 items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-600 shadow-lg shadow-rose-500/20">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent" data-testid="link-logo">
                MeetMuse
              </span>
            </div>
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
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950/90 to-rose-950/80" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />
          
          <div className="container relative mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-8 gap-2 bg-white/10 text-amber-200 backdrop-blur-md border-amber-500/20 px-4 py-2">
              <Crown className="h-4 w-4 text-amber-400" />
              <span className="uppercase tracking-wider text-xs font-medium">Become a Companion</span>
            </Badge>
            
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl" data-testid="text-hero-title">
              <span className="font-serif italic">Own</span> Your Time.
              <br />
              <span className="text-rose-300">Set Your Worth.</span>
            </h1>
            
            <p className="mx-auto mt-8 max-w-2xl text-lg text-rose-100/80 leading-relaxed" data-testid="text-hero-description">
              Join Bangalore's exclusive companion platform. 
              Meet quality clients, set your own rates, and work on your terms with complete discretion.
            </p>
            
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              {authLoading ? (
                <Button size="lg" disabled className="bg-white/20 text-white">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </Button>
              ) : !user ? (
                <a href="/api/login">
                  <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-500 to-amber-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" data-testid="button-get-started">
                    Start Your Journey
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              ) : isProvider ? (
                <Link href="/profile?tab=settings">
                  <Button size="lg" className="gap-2 bg-gradient-to-r from-rose-500 to-amber-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" data-testid="button-manage-profile">
                    Manage Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gap-2 bg-gradient-to-r from-rose-500 to-amber-600 border-0 text-white shadow-lg shadow-rose-500/25 px-8" 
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
                      Become a Companion
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
            {isProvider && (
              <p className="mt-6 text-sm text-rose-200/70">
                You're already a companion! Visit your profile to manage your offerings.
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
                Why <span className="font-serif italic text-primary">Top</span> Companions Choose Us
              </h2>
              <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to succeed as a premium companion in Bangalore.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {benefits.map((benefit, index) => (
                <Card key={index} className="relative overflow-visible border-primary/10 bg-gradient-to-b from-card to-card/50 hover-elevate" data-testid={`card-benefit-${index}`}>
                  <CardContent className="pt-8 pb-6 px-6">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 to-amber-500/10 border border-rose-500/20">
                      <benefit.icon className="h-7 w-7 text-rose-500" />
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
              <Badge variant="secondary" className="mb-4 uppercase tracking-wider text-xs">How It Works</Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl" data-testid="text-how-it-works-title">
                Start in <span className="font-serif italic text-primary">Minutes</span>
              </h2>
              <p className="mt-6 text-lg text-muted-foreground">
                Simple steps to begin your journey.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={index} className="relative text-center" data-testid={`step-${step.step}`}>
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-amber-600 text-white text-2xl font-bold shadow-lg shadow-rose-500/30">
                    {step.step}
                  </div>
                  {index < steps.length - 1 && (
                    <div className="absolute left-[calc(50%+2.5rem)] top-8 hidden h-0.5 w-[calc(100%-5rem)] bg-gradient-to-r from-rose-500/50 to-transparent lg:block" />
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
            <Card className="overflow-hidden border-rose-500/20 bg-gradient-to-br from-card via-card to-rose-500/5" data-testid="card-earnings">
              <div className="grid md:grid-cols-2">
                <CardContent className="p-10 md:p-14">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10">
                      <DollarSign className="h-5 w-5 text-rose-500" />
                    </div>
                    <Badge variant="secondary" className="uppercase tracking-wider text-xs">Transparent Earnings</Badge>
                  </div>
                  <CardTitle className="text-3xl md:text-4xl mb-6 leading-tight">
                    Keep <span className="font-serif italic text-rose-500">90%</span> of Every Meet
                  </CardTitle>
                  <CardDescription className="text-base mb-8 leading-relaxed">
                    We only take a 10% platform fee. You keep the rest with direct payments from clients.
                    No hidden fees, no surprises.
                  </CardDescription>
                  <ul className="space-y-4">
                    {[
                      "Set your own hourly rates",
                      "No monthly subscription fees",
                      "Direct client payments",
                      "Real-time earnings tracking"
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
                <div className="bg-gradient-to-br from-slate-950 via-purple-950/80 to-rose-950/70 p-10 md:p-14 flex items-center justify-center">
                  <div className="text-center">
                    <Sparkles className="h-10 w-10 text-amber-400 mx-auto mb-4" />
                    <div className="text-7xl md:text-8xl font-bold text-white">90%</div>
                    <div className="mt-4 text-lg text-rose-100/70">Your earnings, always</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-purple-950 to-rose-950" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />
          <div className="container relative mx-auto px-4 text-center">
            <Badge variant="secondary" className="mb-6 bg-white/10 text-amber-200 border-amber-500/20 uppercase tracking-wider text-xs">
              Join MeetMuse
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl" data-testid="text-cta-title">
              Ready to <span className="font-serif italic text-rose-300">Start</span>?
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-rose-100/70 leading-relaxed">
              Join Bangalore's most exclusive companion platform today.
            </p>
            <div className="mt-12">
              {authLoading ? (
                <Button size="lg" disabled className="bg-white/20 text-white">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </Button>
              ) : !user ? (
                <a href="/api/login">
                  <Button size="lg" className="gap-2 bg-white text-slate-900 px-10" data-testid="button-cta-signup">
                    Sign Up Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              ) : isProvider ? (
                <Link href="/profile">
                  <Button size="lg" className="gap-2 bg-white text-slate-900 px-10" data-testid="button-cta-profile">
                    Go to Your Profile
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  className="gap-2 bg-white text-slate-900 px-10" 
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
                      Become a Companion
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
