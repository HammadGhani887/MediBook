import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, Clock, DollarSign } from "lucide-react";
import type { DoctorWithDetails } from "@shared/schema";

interface DoctorCardProps {
  doctor: DoctorWithDetails;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  return (
    <Card
      className="overflow-visible transition-all duration-200 hover:shadow-lg hover-elevate"
      data-testid={`card-doctor-${doctor.id}`}
    >
      <CardContent className="p-6">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-4">
          <Avatar className="h-20 w-20 shrink-0">
            <AvatarImage
              src={doctor.user.avatar}
              alt={`Dr. ${doctor.user.firstName} ${doctor.user.lastName}`}
            />
            <AvatarFallback className="bg-primary text-primary-foreground text-xl">
              {getInitials(doctor.user.firstName, doctor.user.lastName)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2">
            <div>
              <h3 className="font-semibold text-lg">
                Dr. {doctor.user.firstName} {doctor.user.lastName}
              </h3>
              <Badge variant="secondary" className="mt-1">
                {doctor.specialty.name}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground sm:justify-start">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{Number(doctor.rating).toFixed(1)}</span>
                <span className="text-xs">({doctor.reviewCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{doctor.experience} yrs exp</span>
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                <span>${Number(doctor.fee).toFixed(0)}</span>
              </div>
            </div>

            {doctor.about && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {doctor.about}
              </p>
            )}

            <div className="flex flex-col gap-2 pt-2 sm:flex-row">
              <Link href={`/doctors/${doctor.id}`} className="flex-1">
                <Button
                  variant="outline"
                  className="w-full"
                  data-testid={`button-view-profile-${doctor.id}`}
                >
                  View Profile
                </Button>
              </Link>
              <Link href={`/doctors/${doctor.id}?book=true`} className="flex-1">
                <Button
                  className="w-full"
                  data-testid={`button-book-${doctor.id}`}
                >
                  Book Appointment
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
