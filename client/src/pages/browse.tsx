import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SEO, generateBreadcrumbJsonLd } from "@/components/seo";
import { ProviderCard, ProviderCardSkeleton } from "@/components/provider-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Search,
  SlidersHorizontal,
  X,
  MapPin,
  CheckCircle,
  Coffee,
  Wine,
  Lock,
  CalendarHeart,
  Plane,
} from "lucide-react";
import type { User, Service, Review } from "@shared/schema";

interface ProviderWithDetails extends User {
  services?: Service[];
  reviews?: Review[];
  averageRating?: number;
  reviewCount?: number;
  startingPrice?: string;
}

const categories = [
  { id: "cat-coffee", name: "Coffee Date", icon: Coffee },
  { id: "cat-dinner", name: "Dinner Companion", icon: Wine },
  { id: "cat-private", name: "Private Meet", icon: Lock },
  { id: "cat-event", name: "Event Partner", icon: CalendarHeart },
  { id: "cat-extended", name: "Extended Escape", icon: Plane },
];

const sortOptions = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Highest Rated" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
];

export default function Browse() {
  const searchParams = useSearch();
  const [, setLocation] = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");
  const [location, setLocationFilter] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Build query string from filters
  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategories.length > 0) params.set('categories', selectedCategories.join(','));
    if (priceRange[0] > 0) params.set('priceMin', priceRange[0].toString());
    if (priceRange[1] < 500) params.set('priceMax', priceRange[1].toString());
    if (verifiedOnly) params.set('verifiedOnly', 'true');
    if (location) params.set('location', location);
    const queryString = params.toString();
    return queryString ? `/api/providers?${queryString}` : '/api/providers';
  };

  const { data: providers, isLoading } = useQuery<ProviderWithDetails[]>({
    queryKey: [buildQueryString()],
  });

  const activeFiltersCount = [
    selectedCategories.length > 0,
    priceRange[0] > 0 || priceRange[1] < 500,
    verifiedOnly,
    location.length > 0,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 500]);
    setVerifiedOnly(false);
    setLocationFilter("");
  };

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((c) => c !== categoryId)
        : [...prev, categoryId]
    );
  };

  const FiltersContent = () => (
    <div className="space-y-6">
      <div>
        <Label className="text-sm font-semibold mb-3 block">Categories</Label>
        <div className="space-y-2">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox
                id={category.id}
                checked={selectedCategories.includes(category.id)}
                onCheckedChange={() => toggleCategory(category.id)}
                data-testid={`checkbox-category-${category.id}`}
              />
              <label
                htmlFor={category.id}
                className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                <category.icon className="h-4 w-4 text-muted-foreground" />
                {category.name}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-sm font-semibold mb-3 block">
          Price Range: ${priceRange[0]} - ${priceRange[1]}+
        </Label>
        <Slider
          value={priceRange}
          onValueChange={(value) => setPriceRange(value as [number, number])}
          max={500}
          step={10}
          className="mt-2"
          data-testid="slider-price-range"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold mb-3 block">Location</Label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="City or area..."
            value={location}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="pl-9"
            data-testid="input-location-filter"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="verified"
          checked={verifiedOnly}
          onCheckedChange={(checked) => setVerifiedOnly(checked as boolean)}
          data-testid="checkbox-verified-only"
        />
        <label
          htmlFor="verified"
          className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
        >
          <CheckCircle className="h-4 w-4 text-green-600" />
          Verified companions only
        </label>
      </div>

      {activeFiltersCount > 0 && (
        <Button variant="ghost" onClick={clearFilters} className="w-full" data-testid="button-clear-filters">
          Clear All Filters
        </Button>
      )}
    </div>
  );

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: "Home", url: "https://meetmuse.replit.app/" },
    { name: "Browse Companions", url: "https://meetmuse.replit.app/browse" }
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SEO 
        title="Browse Verified Companions"
        description="Discover verified, sophisticated companions in Bangalore. Filter by meet type, price, and preferences. Coffee dates, dinner companions, event partners, and more."
        keywords="browse companions bangalore, verified companions, coffee date, dinner companion, event partner, private meets bangalore"
        canonicalUrl="https://meetmuse.replit.app/browse"
        jsonLd={breadcrumbJsonLd}
      />
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold" data-testid="text-browse-title">
              Browse Companions
            </h1>
            <p className="mt-2 text-muted-foreground">
              Discover verified companions for memorable experiences in Bangalore
            </p>
          </div>

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search companions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>

            <div className="flex items-center gap-2">
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="gap-2 lg:hidden" data-testid="button-mobile-filters">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                    {activeFiltersCount > 0 && (
                      <Badge variant="secondary" className="ml-1">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FiltersContent />
                  </div>
                </SheetContent>
              </Sheet>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48" data-testid="select-sort">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Active filters:</span>
              {selectedCategories.map((categoryId) => {
                const category = categories.find((c) => c.id === categoryId);
                return (
                  <Badge key={categoryId} variant="secondary" className="gap-1">
                    {category?.name}
                    <button onClick={() => toggleCategory(categoryId)} className="ml-1">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}
              {(priceRange[0] > 0 || priceRange[1] < 500) && (
                <Badge variant="secondary" className="gap-1">
                  ${priceRange[0]} - ${priceRange[1]}
                  <button onClick={() => setPriceRange([0, 500])} className="ml-1">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {verifiedOnly && (
                <Badge variant="secondary" className="gap-1">
                  Verified only
                  <button onClick={() => setVerifiedOnly(false)} className="ml-1">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {location && (
                <Badge variant="secondary" className="gap-1">
                  {location}
                  <button onClick={() => setLocationFilter("")} className="ml-1">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}

          <div className="flex gap-8">
            <aside className="hidden w-64 shrink-0 lg:block">
              <div className="sticky top-24 rounded-lg border bg-card p-6">
                <h2 className="mb-6 text-lg font-semibold">Filters</h2>
                <FiltersContent />
              </div>
            </aside>

            <div className="flex-1">
              {isLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <ProviderCardSkeleton key={i} />
                  ))}
                </div>
              ) : providers && providers.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {providers.map((provider) => (
                    <ProviderCard
                      key={provider.id}
                      provider={provider}
                      averageRating={provider.averageRating}
                      reviewCount={provider.reviewCount}
                      startingPrice={provider.startingPrice}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Search className="h-16 w-16 text-muted-foreground/50 mb-4" />
                  <h2 className="text-xl font-semibold">No providers found</h2>
                  <p className="mt-2 text-muted-foreground max-w-md">
                    Try adjusting your filters or search query to find more service providers.
                  </p>
                  {activeFiltersCount > 0 && (
                    <Button variant="outline" onClick={clearFilters} className="mt-4">
                      Clear All Filters
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
