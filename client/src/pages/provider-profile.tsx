import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Star,
  MapPin,
  CheckCircle,
  Shield,
  Heart,
  MessageSquare,
  Calendar,
  Clock,
  Camera,
  ChevronLeft,
  Share2,
} from "lucide-react";
import type { User, Service, Review, PortfolioImage } from "@shared/schema";

interface ProviderDetails extends User {
  services?: Service[];
  reviews?: (Review & { reviewer?: User })[];
  portfolioImages?: PortfolioImage[];
  averageRating?: number;
  reviewCount?: number;
}

export default function ProviderProfile() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: provider, isLoading } = useQuery<ProviderDetails>({
    queryKey: ["/api/providers", id],
  });

  const { data: isFavorited } = useQuery<boolean>({
    queryKey: ["/api/favorites/check", id],
    enabled: isAuthenticated,
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      if (isFavorited) {
        await apiRequest("DELETE", `/api/favorites/${id}`);
      } else {
        await apiRequest("POST", "/api/favorites", { providerId: id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites/check", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({
        title: isFavorited ? "Removed from favorites" : "Added to favorites",
        description: isFavorited
          ? "Provider removed from your favorites"
          : "Provider added to your favorites",
      });
    },
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <div className="container mx-auto px-4 py-8">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <Skeleton className="aspect-square rounded-lg" />
              </div>
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-24 w-full" />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <div className="container mx-auto px-4 py-16 text-center">
            <h1 className="text-2xl font-bold">Provider not found</h1>
            <p className="mt-2 text-muted-foreground">
              The provider you're looking for doesn't exist.
            </p>
            <Link href="/browse">
              <Button className="mt-4">Browse Providers</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Link href="/browse">
              <Button variant="ghost" className="gap-2" data-testid="button-back-browse">
                <ChevronLeft className="h-4 w-4" />
                Back to Browse
              </Button>
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                <Card>
                  <CardContent className="p-0">
                    <div className="relative aspect-square overflow-hidden rounded-t-lg">
                      <Avatar className="h-full w-full rounded-none">
                        <AvatarImage
                          src={provider.profileImageUrl || undefined}
                          alt={`${provider.firstName} ${provider.lastName}`}
                          className="h-full w-full object-cover"
                        />
                        <AvatarFallback className="h-full w-full rounded-none text-6xl">
                          {getInitials(provider.firstName, provider.lastName)}
                        </AvatarFallback>
                      </Avatar>

                      {provider.isVerified && (
                        <Badge className="absolute right-3 top-3 gap-1 bg-green-600">
                          <CheckCircle className="h-3 w-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    <div className="p-6 space-y-4">
                      <div>
                        <h1 className="text-2xl font-bold" data-testid="text-provider-name">
                          {provider.firstName} {provider.lastName}
                        </h1>
                        {provider.headline && (
                          <p className="text-muted-foreground" data-testid="text-provider-headline">
                            {provider.headline}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold" data-testid="text-provider-rating">
                            {provider.averageRating
                              ? provider.averageRating.toFixed(1)
                              : "New"}
                          </span>
                          {provider.reviewCount && provider.reviewCount > 0 && (
                            <span className="text-muted-foreground">
                              ({provider.reviewCount} reviews)
                            </span>
                          )}
                        </div>
                      </div>

                      {provider.location && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span data-testid="text-provider-location">{provider.location}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {provider.isVerified && (
                          <Badge variant="outline" className="gap-1">
                            <Shield className="h-3 w-3" />
                            ID Verified
                          </Badge>
                        )}
                        <Badge variant="outline" className="gap-1">
                          <Clock className="h-3 w-3" />
                          Quick Response
                        </Badge>
                      </div>

                      <div className="flex gap-2 pt-4">
                        {isAuthenticated && user?.id !== provider.id && (
                          <>
                            <Link href={`/book/${provider.id}`} className="flex-1">
                              <Button className="w-full gap-2" data-testid="button-book-now">
                                <Calendar className="h-4 w-4" />
                                Book Now
                              </Button>
                            </Link>
                            <Link href={`/messages/new?provider=${provider.id}`}>
                              <Button variant="outline" size="icon" data-testid="button-message">
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => favoriteMutation.mutate()}
                              disabled={favoriteMutation.isPending}
                              data-testid="button-favorite"
                            >
                              <Heart
                                className={`h-4 w-4 ${
                                  isFavorited ? "fill-red-500 text-red-500" : ""
                                }`}
                              />
                            </Button>
                          </>
                        )}
                        <Button variant="outline" size="icon" data-testid="button-share">
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Member Since</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg font-semibold">
                      {provider.createdAt ? formatDate(provider.createdAt) : "N/A"}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="lg:col-span-2">
              <Tabs defaultValue="about" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="about" data-testid="tab-about">About</TabsTrigger>
                  <TabsTrigger value="services" data-testid="tab-services">Services</TabsTrigger>
                  <TabsTrigger value="portfolio" data-testid="tab-portfolio">Portfolio</TabsTrigger>
                  <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews</TabsTrigger>
                </TabsList>

                <TabsContent value="about" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>About Me</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {provider.bio ? (
                        <p className="text-muted-foreground whitespace-pre-wrap" data-testid="text-provider-bio">
                          {provider.bio}
                        </p>
                      ) : (
                        <p className="text-muted-foreground italic">
                          No bio available yet.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="services" className="space-y-4">
                  {provider.services && provider.services.length > 0 ? (
                    provider.services.map((service) => (
                      <Card key={service.id} className="hover-elevate" data-testid={`card-service-${service.id}`}>
                        <CardContent className="flex items-center justify-between p-6">
                          <div className="space-y-1">
                            <h3 className="font-semibold">{service.title}</h3>
                            {service.description && (
                              <p className="text-sm text-muted-foreground">
                                {service.description}
                              </p>
                            )}
                            {service.duration && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {service.duration} minutes
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold">${service.price}</p>
                            {isAuthenticated && user?.id !== provider.id && (
                              <Link href={`/book/${provider.id}?service=${service.id}`}>
                                <Button size="sm" className="mt-2">
                                  Book
                                </Button>
                              </Link>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">
                          No services listed yet.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="portfolio">
                  {provider.portfolioImages && provider.portfolioImages.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {provider.portfolioImages.map((image) => (
                        <div
                          key={image.id}
                          className="group relative aspect-square overflow-hidden rounded-lg"
                          data-testid={`portfolio-image-${image.id}`}
                        >
                          <img
                            src={image.imageUrl}
                            alt={image.caption || "Portfolio image"}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                          {image.caption && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-8 opacity-0 group-hover:opacity-100 transition-opacity">
                              <p className="text-sm text-white">{image.caption}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-16 text-center">
                        <Camera className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          No portfolio images yet.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="reviews" className="space-y-4">
                  {provider.reviews && provider.reviews.length > 0 ? (
                    provider.reviews.map((review) => (
                      <Card key={review.id} data-testid={`card-review-${review.id}`}>
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-10 w-10">
                              <AvatarImage
                                src={review.reviewer?.profileImageUrl || undefined}
                                className="object-cover"
                              />
                              <AvatarFallback>
                                {getInitials(
                                  review.reviewer?.firstName,
                                  review.reviewer?.lastName
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-semibold">
                                    {review.reviewer?.firstName}{" "}
                                    {review.reviewer?.lastName}
                                  </p>
                                  <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`h-4 w-4 ${
                                          i < review.rating
                                            ? "fill-yellow-400 text-yellow-400"
                                            : "text-muted-foreground/30"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  {review.createdAt
                                    ? formatDate(review.createdAt)
                                    : ""}
                                </span>
                              </div>
                              {review.comment && (
                                <p className="mt-3 text-muted-foreground">
                                  {review.comment}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="py-16 text-center">
                        <Star className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          No reviews yet. Be the first to leave a review!
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
