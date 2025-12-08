import { Link } from "wouter";
import { Shield, Lock, Phone, Sparkles } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 bg-gradient-to-b from-card to-background">
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-600 shadow-lg shadow-rose-500/20">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-semibold bg-gradient-to-r from-rose-500 to-amber-600 bg-clip-text text-transparent">
                MeetMuse
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Bangalore's exclusive companion platform. Discreet connections, verified profiles, genuine encounters.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Platform</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/browse" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-browse">
                  Browse Companions
                </Link>
              </li>
              <li>
                <Link href="/become-provider" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-become-provider">
                  Become a Companion
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-how-it-works">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-pricing">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Support</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/help" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-help">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/safety" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-safety">
                  Safety Guidelines
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-contact">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-faq">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Legal</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/terms" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-terms">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-privacy">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-foreground/80 hover:text-primary transition-colors" data-testid="link-footer-cookies">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-border/50 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/10">
                <Lock className="h-4 w-4 text-rose-500" />
              </div>
              <span>100% Discreet</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/10">
                <Shield className="h-4 w-4 text-rose-500" />
              </div>
              <span>Verified Profiles</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/10">
                <Phone className="h-4 w-4 text-rose-500" />
              </div>
              <span>24/7 Support</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} MeetMuse BLR. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
