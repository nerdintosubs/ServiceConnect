import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  MessageSquare,
  Star,
  Clock,
  TrendingUp,
  Users,
  ArrowRight,
  Plus,
  Settings,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import type { Booking, User } from "@shared/schema";

interface DashboardStats {
  upcomingBookings: number;
  totalEarnings: string;
  averageRating: number;
  responseTime: string;
  totalCustomers?: number;
  completedBookings?: number;
}

interface BookingWithDetails extends Booking {
  customer?: User;
  provider?: User;
  service?: { title: string; price: string };
}

export default function Home() {
  const { user, isLoading: authLoading } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user,
  });

  const { data: upcomingBookings, isLoading: bookingsLoading } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/bookings/upcoming"],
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
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500/10 text-green-600 border-green-200";
      case "pending":
        return "bg-yellow-500/10 text-yellow-600 border-yellow-200";
      case "completed":
        return "bg-blue-500/10 text-blue-600 border-blue-200";
      case "cancelled":
        return "bg-red-500/10 text-red-600 border-red-200";
      default:
        return "";
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-48 mb-8" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
                Welcome back, {user?.firstName || "there"}!
              </h1>
              <p className="text-muted-foreground">
                {isProvider
                  ? "Here's what's happening with your services today."
                  : "Manage your bookings and discover new services."}
              </p>
            </div>
            <div className="flex gap-2">
              {isProvider ? (
                <>
                  <Link href="/services/new">
                    <Button className="gap-2" data-testid="button-add-service">
                      <Plus className="h-4 w-4" />
                      Add Service
                    </Button>
                  </Link>
                  <Link href="/settings">
                    <Button variant="outline" size="icon" data-testid="button-settings">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </Link>
                </>
              ) : (
                <Link href="/browse">
                  <Button className="gap-2" data-testid="button-browse-services">
                    Browse Services
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card data-testid="card-stat-bookings">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Upcoming Bookings
                </CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="text-2xl font-bold">{stats?.upcomingBookings || 0}</div>
                )}
              </CardContent>
            </Card>

            {isProvider && (
              <>
                <Card data-testid="card-stat-earnings">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Total Earnings
                    </CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      <div className="text-2xl font-bold">${stats?.totalEarnings || "0.00"}</div>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-stat-rating">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Average Rating
                    </CardTitle>
                    <Star className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold">
                          {stats?.averageRating ? stats.averageRating.toFixed(1) : "N/A"}
                        </span>
                        {stats?.averageRating && (
                          <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-stat-response">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Response Time
                    </CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      <div className="text-2xl font-bold">{stats?.responseTime || "< 1hr"}</div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {!isProvider && (
              <>
                <Card data-testid="card-stat-completed">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Completed Bookings
                    </CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <div className="text-2xl font-bold">{stats?.completedBookings || 0}</div>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-stat-messages">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Messages
                    </CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <Link href="/messages">
                      <Button variant="ghost" className="h-auto p-0 text-2xl font-bold">
                        View All
                      </Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card data-testid="card-stat-favorites">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Saved Providers
                    </CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <Link href="/favorites">
                      <Button variant="ghost" className="h-auto p-0 text-2xl font-bold">
                        View All
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-upcoming-bookings">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Upcoming Bookings</CardTitle>
                <Link href="/bookings">
                  <Button variant="ghost" size="sm" className="gap-1">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : upcomingBookings && upcomingBookings.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingBookings.slice(0, 5).map((booking) => {
                      const otherUser = isProvider ? booking.customer : booking.provider;
                      return (
                        <Link key={booking.id} href={`/bookings/${booking.id}`}>
                          <div className="flex items-center gap-4 rounded-lg p-3 hover-elevate cursor-pointer" data-testid={`booking-item-${booking.id}`}>
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={otherUser?.profileImageUrl || undefined} className="object-cover" />
                              <AvatarFallback>
                                {getInitials(otherUser?.firstName, otherUser?.lastName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium truncate">
                                  {otherUser?.firstName} {otherUser?.lastName}
                                </p>
                                <Badge variant="outline" className={getStatusColor(booking.status || "pending")}>
                                  {booking.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground truncate">
                                {booking.service?.title} - {formatDate(booking.scheduledDate)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">${booking.totalPrice}</p>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">No upcoming bookings</p>
                    {!isProvider && (
                      <Link href="/browse">
                        <Button variant="ghost" className="mt-2">
                          Browse Services
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-quick-actions">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Link href="/messages">
                    <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4" data-testid="button-quick-messages">
                      <MessageSquare className="h-5 w-5" />
                      <div className="text-left">
                        <p className="font-medium">Messages</p>
                        <p className="text-xs text-muted-foreground">View conversations</p>
                      </div>
                    </Button>
                  </Link>

                  <Link href="/bookings">
                    <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4" data-testid="button-quick-bookings">
                      <Calendar className="h-5 w-5" />
                      <div className="text-left">
                        <p className="font-medium">Bookings</p>
                        <p className="text-xs text-muted-foreground">Manage appointments</p>
                      </div>
                    </Button>
                  </Link>

                  {isProvider ? (
                    <>
                      <Link href="/profile">
                        <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4" data-testid="button-quick-profile">
                          <Users className="h-5 w-5" />
                          <div className="text-left">
                            <p className="font-medium">Edit Profile</p>
                            <p className="text-xs text-muted-foreground">Update your info</p>
                          </div>
                        </Button>
                      </Link>

                      <Link href="/services">
                        <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4" data-testid="button-quick-services">
                          <Settings className="h-5 w-5" />
                          <div className="text-left">
                            <p className="font-medium">My Services</p>
                            <p className="text-xs text-muted-foreground">Manage offerings</p>
                          </div>
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/browse">
                        <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4" data-testid="button-quick-browse">
                          <Users className="h-5 w-5" />
                          <div className="text-left">
                            <p className="font-medium">Browse</p>
                            <p className="text-xs text-muted-foreground">Find providers</p>
                          </div>
                        </Button>
                      </Link>

                      <Link href="/favorites">
                        <Button variant="outline" className="w-full justify-start gap-2 h-auto py-4" data-testid="button-quick-favorites">
                          <Star className="h-5 w-5" />
                          <div className="text-left">
                            <p className="font-medium">Favorites</p>
                            <p className="text-xs text-muted-foreground">Saved providers</p>
                          </div>
                        </Button>
                      </Link>
                    </>
                  )}
                </div>

                {!user?.isVerified && isProvider && (
                  <div className="mt-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-900/20">
                    <div className="flex gap-3">
                      <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-800 dark:text-yellow-200">Complete Your Verification</p>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                          Verified providers get more bookings and higher trust from customers.
                        </p>
                        <Link href="/settings/verification">
                          <Button variant="ghost" className="h-auto p-0 mt-2 text-yellow-700 dark:text-yellow-300">
                            Get Verified
                            <ArrowRight className="h-4 w-4 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
