import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Star,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import type { Booking, User, Service } from "@shared/schema";

interface BookingWithDetails extends Booking {
  customer?: User;
  provider?: User;
  service?: Service;
}

export default function Bookings() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("upcoming");

  const { data: bookings, isLoading } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/bookings", activeTab],
    queryFn: async () => {
      const res = await fetch(`/api/bookings?status=${activeTab}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return res.json();
    },
    enabled: !!user,
  });

  const isProvider = user?.role === "provider" || user?.role === "both";

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (date: Date | string) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "confirmed":
        return {
          color: "bg-green-500/10 text-green-600 border-green-200 dark:border-green-800",
          icon: CheckCircle,
          label: "Confirmed",
        };
      case "pending":
        return {
          color: "bg-yellow-500/10 text-yellow-600 border-yellow-200 dark:border-yellow-800",
          icon: AlertCircle,
          label: "Pending",
        };
      case "completed":
        return {
          color: "bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800",
          icon: CheckCircle,
          label: "Completed",
        };
      case "cancelled":
        return {
          color: "bg-red-500/10 text-red-600 border-red-200 dark:border-red-800",
          icon: XCircle,
          label: "Cancelled",
        };
      default:
        return {
          color: "",
          icon: AlertCircle,
          label: status,
        };
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-48 mb-8" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const BookingCard = ({ booking }: { booking: BookingWithDetails }) => {
    const otherUser = isProvider ? booking.customer : booking.provider;
    const statusConfig = getStatusConfig(booking.status || "pending");
    const StatusIcon = statusConfig.icon;

    return (
      <Card className="hover-elevate" data-testid={`card-booking-${booking.id}`}>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="h-14 w-14">
                <AvatarImage src={otherUser?.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback>
                  {getInitials(otherUser?.firstName, otherUser?.lastName)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-lg">
                    {otherUser?.firstName} {otherUser?.lastName}
                  </h3>
                  <Badge variant="outline" className={statusConfig.color}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {statusConfig.label}
                  </Badge>
                </div>

                <p className="text-muted-foreground">{booking.service?.title}</p>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(booking.scheduledDate)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {formatTime(booking.scheduledDate)}
                  </div>
                  {booking.duration && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {booking.duration} min
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <p className="text-2xl font-bold">${booking.totalPrice}</p>
              <div className="flex gap-2">
                <Link href={`/messages?booking=${booking.id}`}>
                  <Button variant="outline" size="sm" className="gap-1" data-testid={`button-message-${booking.id}`}>
                    <MessageSquare className="h-4 w-4" />
                    Message
                  </Button>
                </Link>
                <Link href={`/bookings/${booking.id}`}>
                  <Button size="sm" className="gap-1" data-testid={`button-view-${booking.id}`}>
                    Details
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              {booking.status === "completed" && !isProvider && (
                <Link href={`/review/${booking.id}`}>
                  <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground">
                    <Star className="h-4 w-4" />
                    Leave Review
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const EmptyState = ({ tab }: { tab: string }) => {
    const messages = {
      upcoming: {
        title: "No upcoming bookings",
        description: isProvider
          ? "When customers book your services, they'll appear here."
          : "Browse service providers and book your first appointment.",
        action: !isProvider && (
          <Link href="/browse">
            <Button className="mt-4">Browse Services</Button>
          </Link>
        ),
      },
      pending: {
        title: "No pending bookings",
        description: "Bookings awaiting confirmation will appear here.",
        action: null,
      },
      completed: {
        title: "No completed bookings",
        description: "Your completed bookings will be shown here.",
        action: null,
      },
      cancelled: {
        title: "No cancelled bookings",
        description: "Cancelled bookings will appear here.",
        action: null,
      },
    };

    const content = messages[tab as keyof typeof messages] || messages.upcoming;

    return (
      <Card>
        <CardContent className="py-16 text-center">
          <Calendar className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold">{content.title}</h3>
          <p className="mt-2 text-muted-foreground max-w-md mx-auto">
            {content.description}
          </p>
          {content.action}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold" data-testid="text-bookings-title">
              My Bookings
            </h1>
            <p className="mt-2 text-muted-foreground">
              {isProvider
                ? "Manage your appointments and service requests"
                : "View and manage your booked services"}
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-4">
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="pending" data-testid="tab-pending">Pending</TabsTrigger>
              <TabsTrigger value="completed" data-testid="tab-completed">Completed</TabsTrigger>
              <TabsTrigger value="cancelled" data-testid="tab-cancelled">Cancelled</TabsTrigger>
            </TabsList>

            {["upcoming", "pending", "completed", "cancelled"].map((tab) => (
              <TabsContent key={tab} value={tab} className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i}>
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <Skeleton className="h-14 w-14 rounded-full" />
                            <div className="flex-1 space-y-2">
                              <Skeleton className="h-5 w-48" />
                              <Skeleton className="h-4 w-64" />
                              <Skeleton className="h-4 w-40" />
                            </div>
                            <Skeleton className="h-8 w-24" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : bookings && bookings.length > 0 ? (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <BookingCard key={booking.id} booking={booking} />
                    ))}
                  </div>
                ) : (
                  <EmptyState tab={tab} />
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
