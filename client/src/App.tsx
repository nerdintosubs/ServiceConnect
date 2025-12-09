import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Browse from "@/pages/browse";
import ProviderProfile from "@/pages/provider-profile";
import Bookings from "@/pages/bookings";
import Messages from "@/pages/messages";
import Book from "@/pages/book";
import Profile from "@/pages/profile";
import BecomeProvider from "@/pages/become-provider";
import Services from "@/pages/services";
import ServiceForm from "@/pages/service-form";
import AdminDashboard from "@/pages/admin";
import { HowItWorks, Pricing, HelpCenter, SafetyGuidelines, Contact, FAQ } from "@/pages/info-pages";
import { TermsOfService, PrivacyPolicy, CookiePolicy } from "@/pages/legal-pages";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public static pages - accessible to all */}
      <Route path="/how-it-works" component={HowItWorks} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/help" component={HelpCenter} />
      <Route path="/safety" component={SafetyGuidelines} />
      <Route path="/contact" component={Contact} />
      <Route path="/faq" component={FAQ} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/cookies" component={CookiePolicy} />
      
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/browse" component={Browse} />
          <Route path="/provider/:id" component={ProviderProfile} />
          <Route path="/become-provider" component={BecomeProvider} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/dashboard" component={Home} />
          <Route path="/browse" component={Browse} />
          <Route path="/provider/:id" component={ProviderProfile} />
          <Route path="/book/:id" component={Book} />
          <Route path="/bookings" component={Bookings} />
          <Route path="/bookings/:id" component={Bookings} />
          <Route path="/messages" component={Messages} />
          <Route path="/profile" component={Profile} />
          <Route path="/settings" component={Profile} />
          <Route path="/services" component={Services} />
          <Route path="/services/new">{() => <ServiceForm mode="create" />}</Route>
          <Route path="/services/:id/edit">{() => <ServiceForm mode="edit" />}</Route>
          <Route path="/become-provider" component={BecomeProvider} />
          <Route path="/admin" component={AdminDashboard} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="serviceconnect-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
