import { useState } from "react";
import { useParams, useSearch, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle,
  Star,
  Shield,
} from "lucide-react";
import type { User, Service } from "@shared/schema";

interface ProviderDetails extends User {
  services?: Service[];
  averageRating?: number;
  reviewCount?: number;
}

const bookingSchema = z.object({
  serviceId: z.string().min(1, "Please select a service"),
  scheduledDate: z.date({ required_error: "Please select a date" }),
  timeSlot: z.string().min(1, "Please select a time"),
  customerNotes: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

const timeSlots = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
];

export default function Book() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearch();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const preselectedService = new URLSearchParams(searchParams).get("service");

  const { data: provider, isLoading } = useQuery<ProviderDetails>({
    queryKey: ["/api/providers", id],
  });

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: preselectedService || "",
      customerNotes: "",
    },
  });

  const selectedServiceId = form.watch("serviceId");
  const selectedDate = form.watch("scheduledDate");
  const selectedTime = form.watch("timeSlot");

  const selectedService = provider?.services?.find((s) => s.id === selectedServiceId);

  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const scheduledDateTime = new Date(data.scheduledDate);
      const [hours, minutes] = data.timeSlot.split(":");
      scheduledDateTime.setHours(parseInt(hours), parseInt(minutes));

      await apiRequest("POST", "/api/bookings", {
        serviceId: data.serviceId,
        providerId: id,
        scheduledDate: scheduledDateTime.toISOString(),
        duration: selectedService?.duration || 60,
        totalPrice: selectedService?.price || "0",
        customerNotes: data.customerNotes,
      });
    },
    onSuccess: () => {
      toast({
        title: "Booking Request Sent!",
        description: "The provider will confirm your booking shortly.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      setLocation("/bookings");
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "There was an error creating your booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleNext = () => {
    if (step === 1 && !selectedServiceId) {
      form.setError("serviceId", { message: "Please select a service" });
      return;
    }
    if (step === 2 && !selectedDate) {
      form.setError("scheduledDate", { message: "Please select a date" });
      return;
    }
    if (step === 2 && !selectedTime) {
      form.setError("timeSlot", { message: "Please select a time" });
      return;
    }
    setStep(step + 1);
  };

  const handleSubmit = (data: BookingFormData) => {
    if (!isAuthenticated) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to book a service.",
        variant: "destructive",
      });
      window.location.href = "/api/login";
      return;
    }
    createBookingMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-background">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-48 mb-8" />
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <Skeleton className="h-96" />
              </div>
              <div>
                <Skeleton className="h-64" />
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
            <Link href="/browse">
              <Button className="mt-4">Browse Providers</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const steps = [
    { number: 1, title: "Select Service" },
    { number: 2, title: "Choose Date & Time" },
    { number: 3, title: "Add Notes" },
    { number: 4, title: "Confirm Booking" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <Link href={`/provider/${id}`}>
              <Button variant="ghost" className="gap-2" data-testid="button-back-provider">
                <ChevronLeft className="h-4 w-4" />
                Back to Profile
              </Button>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold" data-testid="text-book-title">Book a Service</h1>
            <p className="mt-2 text-muted-foreground">
              Complete the steps below to book with {provider.firstName} {provider.lastName}
            </p>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              {steps.map((s, index) => (
                <div key={s.number} className="flex items-center">
                  <div className={`flex items-center justify-center h-10 w-10 rounded-full font-semibold ${
                    step >= s.number
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {step > s.number ? <CheckCircle className="h-5 w-5" /> : s.number}
                  </div>
                  <span className={`ml-2 hidden sm:inline text-sm ${step >= s.number ? "font-medium" : "text-muted-foreground"}`}>
                    {s.title}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`hidden sm:block w-12 lg:w-24 h-0.5 mx-4 ${
                      step > s.number ? "bg-primary" : "bg-muted"
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  {step === 1 && (
                    <Card data-testid="step-select-service">
                      <CardHeader>
                        <CardTitle>Select a Service</CardTitle>
                        <CardDescription>Choose the service you'd like to book</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <FormField
                          control={form.control}
                          name="serviceId"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <div className="space-y-3">
                                  {provider.services?.map((service) => (
                                    <div
                                      key={service.id}
                                      onClick={() => field.onChange(service.id)}
                                      className={`cursor-pointer rounded-lg border p-4 transition-colors hover-elevate ${
                                        field.value === service.id
                                          ? "border-primary bg-primary/5"
                                          : ""
                                      }`}
                                      data-testid={`service-option-${service.id}`}
                                    >
                                      <div className="flex items-center justify-between">
                                        <div>
                                          <h3 className="font-semibold">{service.title}</h3>
                                          {service.description && (
                                            <p className="text-sm text-muted-foreground mt-1">
                                              {service.description}
                                            </p>
                                          )}
                                          {service.duration && (
                                            <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                                              <Clock className="h-4 w-4" />
                                              {service.duration} minutes
                                            </div>
                                          )}
                                        </div>
                                        <div className="text-right">
                                          <p className="text-2xl font-bold">${service.price}</p>
                                          {field.value === service.id && (
                                            <CheckCircle className="h-5 w-5 text-primary mt-2 ml-auto" />
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {step === 2 && (
                    <Card data-testid="step-select-datetime">
                      <CardHeader>
                        <CardTitle>Choose Date & Time</CardTitle>
                        <CardDescription>Select your preferred appointment date and time</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <FormField
                          control={form.control}
                          name="scheduledDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Date</FormLabel>
                              <FormControl>
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) => date < new Date()}
                                  className="rounded-md border w-fit"
                                  data-testid="calendar-date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="timeSlot"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Time</FormLabel>
                              <FormControl>
                                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                  {timeSlots.map((time) => (
                                    <Button
                                      key={time}
                                      type="button"
                                      variant={field.value === time ? "default" : "outline"}
                                      onClick={() => field.onChange(time)}
                                      className="w-full"
                                      data-testid={`time-slot-${time}`}
                                    >
                                      {time}
                                    </Button>
                                  ))}
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {step === 3 && (
                    <Card data-testid="step-add-notes">
                      <CardHeader>
                        <CardTitle>Add Notes</CardTitle>
                        <CardDescription>Include any special requests or information for the provider</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <FormField
                          control={form.control}
                          name="customerNotes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Message to Provider (Optional)</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Add any special requests, questions, or information the provider should know..."
                                  className="min-h-32"
                                  {...field}
                                  data-testid="input-notes"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </CardContent>
                    </Card>
                  )}

                  {step === 4 && (
                    <Card data-testid="step-confirm">
                      <CardHeader>
                        <CardTitle>Confirm Your Booking</CardTitle>
                        <CardDescription>Review your booking details before confirming</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="rounded-lg border p-4 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Service</span>
                            <span className="font-medium">{selectedService?.title}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Date</span>
                            <span className="font-medium">
                              {selectedDate ? formatDate(selectedDate) : ""}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Time</span>
                            <span className="font-medium">{selectedTime}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Duration</span>
                            <span className="font-medium">{selectedService?.duration || 60} minutes</span>
                          </div>
                          <div className="border-t pt-4 flex items-center justify-between">
                            <span className="font-semibold">Total</span>
                            <span className="text-2xl font-bold">${selectedService?.price}</span>
                          </div>
                        </div>

                        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-900/20">
                          <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            <Shield className="h-4 w-4 inline mr-2" />
                            Your booking request will be sent to {provider.firstName} for confirmation. You'll receive a notification once they accept.
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="flex justify-between mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      disabled={step === 1}
                      data-testid="button-prev-step"
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>
                    {step < 4 ? (
                      <Button type="button" onClick={handleNext} data-testid="button-next-step">
                        Next
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button type="submit" disabled={createBookingMutation.isPending} data-testid="button-confirm-booking">
                        {createBookingMutation.isPending ? "Booking..." : "Confirm Booking"}
                      </Button>
                    )}
                  </div>
                </div>

                <div>
                  <Card className="sticky top-24">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <Avatar className="h-16 w-16">
                          <AvatarImage src={provider.profileImageUrl || undefined} className="object-cover" />
                          <AvatarFallback>
                            {getInitials(provider.firstName, provider.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold">
                            {provider.firstName} {provider.lastName}
                          </h3>
                          {provider.headline && (
                            <p className="text-sm text-muted-foreground">{provider.headline}</p>
                          )}
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">
                              {provider.averageRating?.toFixed(1) || "New"}
                            </span>
                            {provider.reviewCount && (
                              <span className="text-sm text-muted-foreground">
                                ({provider.reviewCount})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {provider.isVerified && (
                        <Badge variant="outline" className="gap-1 mb-4">
                          <CheckCircle className="h-3 w-3 text-green-600" />
                          Verified Provider
                        </Badge>
                      )}

                      {selectedService && (
                        <div className="border-t pt-4 mt-4 space-y-2">
                          <h4 className="font-medium">Booking Summary</h4>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">{selectedService.title}</span>
                            <span>${selectedService.price}</span>
                          </div>
                          {selectedDate && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <CalendarIcon className="h-4 w-4" />
                              {formatDate(selectedDate)}
                            </div>
                          )}
                          {selectedTime && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              {selectedTime}
                            </div>
                          )}
                          <div className="border-t pt-2 mt-2 flex justify-between font-semibold">
                            <span>Total</span>
                            <span>${selectedService.price}</span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
