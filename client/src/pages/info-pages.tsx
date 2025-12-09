import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SEO } from "@/components/seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  UserPlus, 
  Search, 
  MessageSquare, 
  Calendar, 
  Shield, 
  Lock,
  Heart,
  Star,
  Clock,
  Phone,
  Mail,
  MapPin,
  HelpCircle,
  AlertTriangle,
  Eye,
  Users,
  CheckCircle,
  ChevronDown,
  Coffee,
  UtensilsCrossed,
  Home as HomeIcon,
  Ticket,
  Plane,
  LucideIcon
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function HowItWorks() {
  const steps = [
    {
      icon: UserPlus,
      title: "Create Your Profile",
      description: "Sign up securely with Replit Auth. Tell us about yourself and what kind of companionship you're seeking."
    },
    {
      icon: Search,
      title: "Browse Verified Companions",
      description: "Explore our curated selection of verified companions. Filter by services, availability, and preferences."
    },
    {
      icon: MessageSquare,
      title: "Connect & Chat",
      description: "Initiate a conversation to discuss expectations, preferences, and ensure mutual comfort before meeting."
    },
    {
      icon: Calendar,
      title: "Book Your Experience",
      description: "Choose your preferred date, time, and duration. Payments are handled directly between you and your companion."
    },
    {
      icon: Heart,
      title: "Meet & Enjoy",
      description: "Experience genuine companionship. After your meet, leave a review to help others in the community."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="How It Works"
        description="Learn how MeetMuse BLR works. Create your profile, browse verified companions, chat, book your experience, and enjoy genuine connections in Bangalore."
        canonicalUrl="https://meetmuse.replit.app/how-it-works"
      />
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-how-it-works">
                How <span className="bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">MeetMuse</span> Works
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Your journey to meaningful connections starts here. Follow these simple steps to find your perfect companion.
              </p>
            </div>

            <div className="max-w-4xl mx-auto space-y-8">
              {steps.map((step, index) => (
                <div key={index} className="flex gap-6 items-start" data-testid={`step-${index + 1}`}>
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                      <step.icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-semibold text-rose-500">Step {index + 1}</span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-16">
              <Link href="/browse">
                <Button size="lg" className="bg-gradient-to-r from-rose-500 to-amber-600" data-testid="button-get-started">
                  Get Started Now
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

export function Pricing() {
  const tiers: {
    category: string;
    icon: LucideIcon;
    startingPrice: string;
    duration: string;
    description: string;
    features: string[];
  }[] = [
    {
      category: "Coffee Date",
      icon: Coffee,
      startingPrice: "2,499",
      duration: "90 min",
      description: "Perfect for first meetings and casual conversations",
      features: ["Cafe or lounge setting", "Light refreshments included", "No pressure environment"]
    },
    {
      category: "Dinner Companion",
      icon: UtensilsCrossed,
      startingPrice: "4,999",
      duration: "3 hrs",
      description: "Elegant dining experience with charming company",
      features: ["Fine dining venues", "Engaging conversation", "Social companion for events"]
    },
    {
      category: "Private Meet",
      icon: HomeIcon,
      startingPrice: "3,999",
      duration: "1-4 hrs",
      description: "Discreet, intimate encounters in private settings",
      features: ["Complete privacy", "Your preferred location", "Personalized experience"]
    },
    {
      category: "Event Partner",
      icon: Ticket,
      startingPrice: "7,999",
      duration: "5 hrs",
      description: "Sophisticated companion for special occasions",
      features: ["Formal events", "Corporate functions", "Social gatherings"]
    },
    {
      category: "Extended Escape",
      icon: Plane,
      startingPrice: "14,999",
      duration: "6-12 hrs",
      description: "Extended companionship for memorable experiences",
      features: ["Day trips", "Weekend getaways", "Special occasions"]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Pricing & Services"
        description="Explore MeetMuse BLR companion services and pricing. Coffee dates from Rs2499, dinner companions from Rs4999, private meets, event partners, and extended escapes."
        canonicalUrl="https://meetmuse.replit.app/pricing"
      />
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-pricing">
                Transparent <span className="bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">Pricing</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our companions set their own rates. Here's a general guide to help you plan your experience.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {tiers.map((tier, index) => {
                const IconComponent = tier.icon;
                return (
                  <Card key={index} className="relative overflow-visible" data-testid={`pricing-card-${index}`}>
                    <CardHeader>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center mb-2">
                        <IconComponent className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle className="text-xl">{tier.category}</CardTitle>
                      <p className="text-sm text-muted-foreground">{tier.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-4">
                        <span className="text-3xl font-bold">₹{tier.startingPrice}</span>
                        <span className="text-muted-foreground"> / starting</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                        <Clock className="w-4 h-4" />
                        <span>{tier.duration}</span>
                      </div>
                      <ul className="space-y-2">
                        {tier.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-rose-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="mt-12 max-w-2xl mx-auto">
              <Card className="bg-gradient-to-r from-rose-500/10 to-amber-500/10 border-rose-500/20">
                <CardContent className="p-6 text-center">
                  <Shield className="w-12 h-12 text-rose-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Direct Payments</h3>
                  <p className="text-muted-foreground">
                    All payments are handled directly between you and your companion. This ensures privacy and flexibility for both parties.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function HelpCenter() {
  const topics = [
    {
      icon: UserPlus,
      title: "Getting Started",
      description: "Learn how to create your account and set up your profile."
    },
    {
      icon: Search,
      title: "Finding Companions",
      description: "Tips for browsing, filtering, and choosing the right companion."
    },
    {
      icon: Calendar,
      title: "Booking & Scheduling",
      description: "How to book appointments and manage your schedule."
    },
    {
      icon: MessageSquare,
      title: "Messaging",
      description: "Communication guidelines and chat features."
    },
    {
      icon: Shield,
      title: "Safety & Security",
      description: "How we protect you and best practices for safe meetings."
    },
    {
      icon: Star,
      title: "Reviews & Ratings",
      description: "Understanding and leaving reviews for companions."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Help Center"
        description="Get help with MeetMuse BLR. FAQs about bookings, companion verification, payments, safety guidelines, and account management."
        canonicalUrl="https://meetmuse.replit.app/help"
      />
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-help">
                Help <span className="bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">Center</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Find answers to common questions and learn how to make the most of MeetMuse.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {topics.map((topic, index) => (
                <Card key={index} className="hover-elevate cursor-pointer" data-testid={`help-topic-${index}`}>
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 flex items-center justify-center mb-4">
                      <topic.icon className="w-6 h-6 text-rose-500" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{topic.title}</h3>
                    <p className="text-sm text-muted-foreground">{topic.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-16 text-center">
              <p className="text-muted-foreground mb-4">Can't find what you're looking for?</p>
              <Link href="/contact">
                <Button variant="outline" data-testid="button-contact-support">
                  Contact Support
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

export function SafetyGuidelines() {
  const guidelines = [
    {
      icon: Eye,
      title: "Verify Profiles",
      tips: [
        "Look for the verified badge on companion profiles",
        "Read reviews from other clients",
        "Check profile completeness and authenticity"
      ]
    },
    {
      icon: MessageSquare,
      title: "Communicate First",
      tips: [
        "Always chat before meeting in person",
        "Discuss expectations and boundaries clearly",
        "Trust your instincts about the conversation"
      ]
    },
    {
      icon: MapPin,
      title: "Safe Meeting Locations",
      tips: [
        "For first meets, choose public places",
        "Share your location with a trusted friend",
        "Have your own transportation"
      ]
    },
    {
      icon: Lock,
      title: "Protect Your Privacy",
      tips: [
        "Don't share personal financial information",
        "Use the platform's messaging system",
        "Be cautious with personal details initially"
      ]
    },
    {
      icon: AlertTriangle,
      title: "Report Concerns",
      tips: [
        "Report suspicious behavior immediately",
        "Block users who make you uncomfortable",
        "Contact our support team for help"
      ]
    },
    {
      icon: Users,
      title: "Respect & Consent",
      tips: [
        "Always obtain clear consent",
        "Respect stated boundaries",
        "Communicate openly throughout"
      ]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Safety Guidelines"
        description="Safety tips for clients and companions on MeetMuse BLR. Meeting safely, verification process, emergency contacts, and reporting concerns."
        canonicalUrl="https://meetmuse.replit.app/safety"
      />
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-safety">
                Safety <span className="bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">Guidelines</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Your safety is our priority. Follow these guidelines for safe and enjoyable experiences.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
              {guidelines.map((item, index) => (
                <Card key={index} data-testid={`safety-card-${index}`}>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center mb-2">
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {item.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-12 max-w-2xl mx-auto">
              <Card className="border-rose-500/20 bg-rose-500/5">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-6 h-6 text-rose-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">24/7 Emergency Support</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        If you ever feel unsafe during a meet, contact our emergency support line immediately.
                      </p>
                      <p className="text-rose-500 font-semibold">support@meetmuse.in</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you for your message. We'll get back to you within 24 hours.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Contact Us"
        description="Contact MeetMuse BLR support. Get help with bookings, account issues, safety concerns, or partnership inquiries. Based in Bangalore."
        canonicalUrl="https://meetmuse.replit.app/contact"
      />
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-contact">
                Contact <span className="bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">Us</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Have questions? We're here to help. Reach out to our team.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
              <div className="space-y-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 flex items-center justify-center">
                        <Mail className="w-6 h-6 text-rose-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Email</h3>
                        <p className="text-sm text-muted-foreground">support@meetmuse.in</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-rose-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Response Time</h3>
                        <p className="text-sm text-muted-foreground">Within 24 hours</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500/20 to-amber-500/20 flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-rose-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Location</h3>
                        <p className="text-sm text-muted-foreground">Bangalore, Karnataka, India</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Send us a message</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        data-testid="input-contact-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        data-testid="input-contact-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        required
                        data-testid="input-contact-subject"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        rows={4}
                        required
                        data-testid="input-contact-message"
                      />
                    </div>
                    <Button type="submit" className="w-full bg-gradient-to-r from-rose-500 to-amber-600" data-testid="button-contact-submit">
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function FAQ() {
  const faqs = [
    {
      question: "How does MeetMuse work?",
      answer: "MeetMuse connects verified companions with clients seeking genuine companionship. Browse profiles, chat to establish comfort, and book your experience. All payments are handled directly between you and your companion."
    },
    {
      question: "How are companions verified?",
      answer: "Every companion goes through a verification process including identity verification, profile review, and background checks. Look for the verified badge on profiles to ensure authenticity."
    },
    {
      question: "Is my privacy protected?",
      answer: "Absolutely. We use secure authentication, encrypted messaging, and never share your personal information. Your browsing and booking history is completely private."
    },
    {
      question: "How do payments work?",
      answer: "Payments are handled directly between you and your companion. This ensures maximum privacy and flexibility. Discuss payment terms during your initial conversation."
    },
    {
      question: "Can I become a companion?",
      answer: "Yes! Click 'Become a Companion' to start your application. You'll need to provide identity verification, photos, and complete our onboarding process. Our team reviews all applications."
    },
    {
      question: "What if I need to cancel a booking?",
      answer: "Contact your companion directly as soon as possible. Each companion has their own cancellation policy, which you should discuss before booking."
    },
    {
      question: "How do I report a concern?",
      answer: "Use the report button on any profile or message, or contact our support team directly. We take all reports seriously and investigate promptly."
    },
    {
      question: "What types of experiences are available?",
      answer: "We offer Coffee Dates, Dinner Companions, Private Meets, Event Partners, and Extended Escapes. Each companion offers different services, so check individual profiles for details."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO 
        title="Frequently Asked Questions"
        description="Common questions about MeetMuse BLR. How bookings work, companion verification, payment methods, cancellation policy, and privacy."
        canonicalUrl="https://meetmuse.replit.app/faq"
      />
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-faq">
                Frequently Asked <span className="bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">Questions</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Find answers to the most common questions about MeetMuse.
              </p>
            </div>

            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="space-y-4">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`} className="border rounded-lg px-6" data-testid={`faq-item-${index}`}>
                    <AccordionTrigger className="text-left hover:no-underline">
                      <span className="font-medium">{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            <div className="mt-16 text-center">
              <p className="text-muted-foreground mb-4">Still have questions?</p>
              <Link href="/contact">
                <Button variant="outline" data-testid="button-faq-contact">
                  Contact Us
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
