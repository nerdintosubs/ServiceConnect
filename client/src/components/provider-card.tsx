import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin, CheckCircle, MessageCircle } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import type { User, Service, Review } from "@shared/schema";

interface ProviderCardProps {
  provider: User & {
    services?: Service[];
    reviews?: Review[];
  };
  averageRating?: number;
  reviewCount?: number;
  startingPrice?: string;
}

export function ProviderCard({ provider, averageRating = 0, reviewCount = 0, startingPrice }: ProviderCardProps) {
  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  return (
    <Link href={`/provider/${provider.id}`}>
      <Card className="group overflow-visible hover-elevate cursor-pointer transition-all duration-200" data-testid={`card-provider-${provider.id}`}>
        <CardContent className="p-0">
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-md">
            <Avatar className="h-full w-full rounded-none">
              <AvatarImage
                src={provider.profileImageUrl || undefined}
                alt={`${provider.firstName} ${provider.lastName}`}
                className="h-full w-full object-cover"
              />
              <AvatarFallback className="h-full w-full rounded-none text-4xl">
                {getInitials(provider.firstName, provider.lastName)}
              </AvatarFallback>
            </Avatar>
            
            <div className="absolute right-2 top-2 flex flex-col gap-1">
              {provider.isVerified && (
                <Badge variant="secondary" className="gap-1 bg-background/90 backdrop-blur-sm">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span className="text-xs">Verified</span>
                </Badge>
              )}
            </div>

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4 pt-12">
              <h3 className="text-lg font-semibold text-white" data-testid={`text-provider-name-${provider.id}`}>
                {provider.firstName} {provider.lastName}
              </h3>
              {provider.headline && (
                <p className="text-sm text-white/80" data-testid={`text-provider-headline-${provider.id}`}>
                  {provider.headline}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium" data-testid={`text-rating-${provider.id}`}>
                  {averageRating > 0 ? averageRating.toFixed(1) : "New"}
                </span>
                {reviewCount > 0 && (
                  <span className="text-sm text-muted-foreground">({reviewCount})</span>
                )}
              </div>
              {startingPrice && (
                <Badge variant="outline" className="text-sm" data-testid={`text-price-${provider.id}`}>
                  From ${startingPrice}
                </Badge>
              )}
            </div>

            {provider.location && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span data-testid={`text-location-${provider.id}`}>{provider.location}</span>
              </div>
            )}

            {provider.phone && (
              <div className="flex items-center gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 gap-1.5"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    let phone = provider.phone?.replace(/\D/g, '') || '';
                    if (phone.length === 10) {
                      phone = `91${phone}`;
                    }
                    if (phone.length > 0) {
                      window.open(`https://wa.me/${phone}`, '_blank');
                    }
                  }}
                  data-testid={`button-whatsapp-${provider.id}`}
                >
                  <SiWhatsapp className="h-3.5 w-3.5 text-green-500" />
                  <span>WhatsApp</span>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function ProviderCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="aspect-[3/4] animate-pulse bg-muted" />
        <div className="space-y-3 p-4">
          <div className="flex items-center justify-between">
            <div className="h-4 w-16 animate-pulse rounded bg-muted" />
            <div className="h-5 w-20 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  );
}
