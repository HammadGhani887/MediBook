import { useState, useEffect } from "react";
import { useParams, useSearch, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BookingModal } from "@/components/BookingModal";
import { PageLoader } from "@/components/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import {
  Star,
  Clock,
  DollarSign,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Award,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";
import type { DoctorWithDetails } from "@shared/schema";

export default function DoctorDetail() {
  const { id } = useParams<{ id: string }>();
  const search = useSearch();
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();

  const params = new URLSearchParams(search);
  const shouldOpenBooking = params.get("book") === "true";

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data: doctor, isLoading } = useQuery<DoctorWithDetails>({
    queryKey: ["/api/doctors", id],
  });

  const { data: availableSlots = [] } = useQuery<string[]>({
    queryKey: ["/api/doctors", id, "slots", selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""],
    enabled: !!selectedDate,
  });

  const bookAppointmentMutation = useMutation({
    mutationFn: async (data: { date: string; time: string; reason: string }) => {
      return apiRequest("POST", "/api/appointments", {
        doctorId: id,
        ...data,
      });
    },
    onSuccess: () => {
      toast({
        title: "Appointment booked!",
        description: "Your appointment has been successfully scheduled.",
      });
      setIsBookingOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
    },
    onError: (error) => {
      toast({
        title: "Booking failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (shouldOpenBooking && doctor) {
      if (!isAuthenticated) {
        toast({
          title: "Login required",
          description: "Please login to book an appointment",
        });
        setLocation(`/login?redirect=/doctors/${id}?book=true`);
      } else {
        setIsBookingOpen(true);
      }
    }
  }, [shouldOpenBooking, doctor, isAuthenticated, id, setLocation, toast]);

  const handleBookClick = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login required",
        description: "Please login to book an appointment",
      });
      setLocation(`/login?redirect=/doctors/${id}?book=true`);
      return;
    }
    setIsBookingOpen(true);
  };

  const handleBookingConfirm = (data: { date: string; time: string; reason: string }) => {
    bookAppointmentMutation.mutate(data);
  };

  if (isLoading) {
    return <PageLoader text="Loading doctor profile..." />;
  }

  if (!doctor) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Doctor not found</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setLocation("/doctors")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Doctors
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => setLocation("/doctors")}
        data-testid="button-back"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Doctors
      </Button>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                <Avatar className="h-28 w-28 sm:h-32 sm:w-32">
                  <AvatarImage
                    src={doctor.user.avatar}
                    alt={`Dr. ${doctor.user.firstName} ${doctor.user.lastName}`}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                    {getInitials(doctor.user.firstName, doctor.user.lastName)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <h1 className="text-2xl font-bold sm:text-3xl">
                      Dr. {doctor.user.firstName} {doctor.user.lastName}
                    </h1>
                    {doctor.isAvailable && (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Available
                      </Badge>
                    )}
                  </div>

                  <Badge variant="secondary" className="mt-2">
                    {doctor.specialty.name}
                  </Badge>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-muted-foreground sm:justify-start">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium text-foreground">
                        {Number(doctor.rating).toFixed(1)}
                      </span>
                      <span className="text-sm">({doctor.reviewCount} reviews)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-5 w-5" />
                      <span>{doctor.experience} years experience</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-5 w-5" />
                      <span>${Number(doctor.fee).toFixed(0)} / consultation</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {doctor.about ||
                  `Dr. ${doctor.user.firstName} ${doctor.user.lastName} is a highly qualified ${doctor.specialty.name} with ${doctor.experience} years of experience in providing exceptional patient care. Committed to staying current with the latest medical advances and dedicated to improving patient outcomes through personalized treatment plans.`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Qualifications & Expertise</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: Award,
                    title: "Board Certified",
                    description: `Certified in ${doctor.specialty.name}`,
                  },
                  {
                    icon: Clock,
                    title: "Experience",
                    description: `${doctor.experience}+ years of practice`,
                  },
                  {
                    icon: Star,
                    title: "Patient Rating",
                    description: `${Number(doctor.rating).toFixed(1)} out of 5 stars`,
                  },
                  {
                    icon: CheckCircle,
                    title: "Consultations",
                    description: `${doctor.reviewCount}+ successful consultations`,
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <span>{doctor.user.email}</span>
                </div>
                {doctor.user.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <span>{doctor.user.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <span>MediBook Healthcare Center</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Book Appointment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-muted/50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Consultation Fee</span>
                    <span className="text-xl font-bold">
                      ${Number(doctor.fee).toFixed(0)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Instant confirmation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Video consultation available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Free cancellation</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleBookClick}
                  disabled={!doctor.isAvailable}
                  data-testid="button-book-appointment"
                >
                  {doctor.isAvailable ? "Book Appointment" : "Not Available"}
                </Button>

                {user?.role === "patient" && (
                  <p className="text-center text-xs text-muted-foreground">
                    By booking, you agree to our terms of service
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {doctor && (
        <BookingModal
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          doctor={doctor}
          availableSlots={availableSlots}
          onConfirm={handleBookingConfirm}
          isLoading={bookAppointmentMutation.isPending}
          onDateChange={setSelectedDate}
        />
      )}
    </div>
  );
}
