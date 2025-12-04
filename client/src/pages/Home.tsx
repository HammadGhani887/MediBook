import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { SpecialtyCard } from "@/components/SpecialtyCard";
import { DoctorCard } from "@/components/DoctorCard";
import { PageLoader } from "@/components/LoadingSpinner";
import {
  Search,
  Calendar,
  Shield,
  Clock,
  Star,
  CheckCircle,
  ArrowRight,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";
import type { Specialty, DoctorWithDetails } from "@shared/schema";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

  const { data: specialties, isLoading: specialtiesLoading } = useQuery<Specialty[]>({
    queryKey: ["/api/specialties"],
  });

  const { data: doctors, isLoading: doctorsLoading } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/doctors"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/doctors?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const featuredDoctors = doctors?.slice(0, 6) || [];
  const displayedSpecialties = specialties?.slice(0, 8) || [];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  Your Health,{" "}
                  <span className="text-primary">Our Priority</span>
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
                  Book appointments with top-rated doctors online. Find specialists,
                  view availability, and schedule your visit in minutes.
                </p>
              </div>

              <form
                onSubmit={handleSearch}
                className="flex max-w-md gap-2"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search doctors, specialties..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
                <Button type="submit" data-testid="button-search">
                  Search
                </Button>
              </form>

              <div className="flex flex-wrap gap-3">
                <Link href="/doctors">
                  <Button size="lg" data-testid="button-find-doctors">
                    Find a Doctor
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    size="lg"
                    variant="outline"
                    data-testid="button-get-started"
                  >
                    Get Started
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">500+</p>
                    <p className="text-xs text-muted-foreground">Doctors</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">50k+</p>
                    <p className="text-xs text-muted-foreground">Appointments</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Star className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">4.9</p>
                    <p className="text-xs text-muted-foreground">Rating</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute -left-4 -top-4 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-4 -right-4 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
                <div className="relative rounded-2xl bg-card p-8 shadow-xl">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
                      <Stethoscope className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">MediBook</h3>
                      <p className="text-sm text-muted-foreground">
                        Healthcare Made Simple
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <Calendar className="h-5 w-5 text-primary" />
                      <span className="text-sm">Easy Online Booking</span>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <Video className="h-5 w-5 text-primary" />
                      <span className="text-sm">Video Consultations</span>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                      <Shield className="h-5 w-5 text-primary" />
                      <span className="text-sm">Verified Doctors</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Browse by Specialty
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Find the right specialist for your healthcare needs
            </p>
          </div>

          {specialtiesLoading ? (
            <PageLoader text="Loading specialties..." />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
                {displayedSpecialties.map((specialty) => (
                  <SpecialtyCard key={specialty.id} specialty={specialty} />
                ))}
              </div>
              {specialties && specialties.length > 8 && (
                <div className="mt-8 text-center">
                  <Link href="/specialties">
                    <Button variant="outline">
                      View All Specialties
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="bg-muted/30 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">How It Works</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Book your appointment in three simple steps
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: 1,
                icon: Search,
                title: "Find a Doctor",
                description:
                  "Search for doctors by specialty, location, or name. View profiles and ratings.",
              },
              {
                step: 2,
                icon: Calendar,
                title: "Book Appointment",
                description:
                  "Select a convenient date and time slot. Fill in your details and confirm.",
              },
              {
                step: 3,
                icon: CheckCircle,
                title: "Get Care",
                description:
                  "Visit the doctor at the scheduled time or join a video consultation.",
              },
            ].map((item) => (
              <Card key={item.step} className="relative overflow-visible">
                <CardContent className="p-6 text-center">
                  <div className="mb-4 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary">
                    <item.icon className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    Step {item.step}
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <h2 className="text-3xl font-bold sm:text-4xl">
                Top Rated Doctors
              </h2>
              <p className="mt-3 text-muted-foreground">
                Consult with our experienced healthcare professionals
              </p>
            </div>
            <Link href="/doctors" className="mt-4 sm:mt-0">
              <Button variant="outline">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {doctorsLoading ? (
            <PageLoader text="Loading doctors..." />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-muted/30 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Why Choose Us</h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Experience healthcare that puts you first
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Shield,
                title: "Verified Doctors",
                description: "All doctors are verified and certified professionals",
              },
              {
                icon: Clock,
                title: "24/7 Availability",
                description: "Book appointments anytime, anywhere",
              },
              {
                icon: Video,
                title: "Video Consult",
                description: "Consult with doctors from the comfort of home",
              },
              {
                icon: Star,
                title: "Top Rated",
                description: "Access to the best rated healthcare providers",
              },
            ].map((feature) => (
              <Card key={feature.title} className="overflow-visible">
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Card className="overflow-hidden bg-primary text-primary-foreground">
            <CardContent className="p-8 sm:p-12">
              <div className="flex flex-col items-center gap-6 text-center lg:flex-row lg:justify-between lg:text-left">
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold sm:text-3xl">
                    Ready to Get Started?
                  </h2>
                  <p className="text-primary-foreground/80 max-w-lg">
                    Join thousands of patients who trust MediBook for their
                    healthcare needs. Book your first appointment today.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/register">
                    <Button
                      size="lg"
                      variant="secondary"
                      data-testid="button-cta-register"
                    >
                      Create Account
                    </Button>
                  </Link>
                  <Link href="/doctors">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10"
                    >
                      Browse Doctors
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
