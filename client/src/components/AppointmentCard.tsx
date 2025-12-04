import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { Calendar, Clock, Video, X, RefreshCw } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { AppointmentWithDetails } from "@shared/schema";

interface AppointmentCardProps {
  appointment: AppointmentWithDetails;
  userRole: "patient" | "doctor";
  onCancel?: (id: string) => void;
  onReschedule?: (id: string) => void;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onJoinCall?: (id: string) => void;
  isPending?: boolean;
}

export function AppointmentCard({
  appointment,
  userRole,
  onCancel,
  onReschedule,
  onAccept,
  onReject,
  onJoinCall,
  isPending,
}: AppointmentCardProps) {
  const person =
    userRole === "patient" ? appointment.doctor.user : appointment.patient;
  const personLabel = userRole === "patient" ? "Dr." : "";

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const canModify = ["pending", "confirmed"].includes(appointment.status);
  const isUpcoming = new Date(appointment.date) >= new Date();

  return (
    <Card
      className="overflow-visible"
      data-testid={`card-appointment-${appointment.id}`}
    >
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <Avatar className="h-12 w-12 sm:h-14 sm:w-14">
              <AvatarImage
                src={person.avatar}
                alt={`${person.firstName} ${person.lastName}`}
              />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(person.firstName, person.lastName)}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-medium">
                  {personLabel} {person.firstName} {person.lastName}
                </h3>
                <StatusBadge status={appointment.status} />
              </div>
              {userRole === "patient" && (
                <p className="text-sm text-muted-foreground">
                  {appointment.doctor.specialty.name}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {format(parseISO(appointment.date), "MMM d, yyyy")}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {appointment.time}
                </span>
              </div>
              {appointment.reason && (
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium">Reason:</span>{" "}
                  {appointment.reason}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
            {userRole === "doctor" && appointment.status === "pending" && (
              <>
                <Button
                  size="sm"
                  onClick={() => onAccept?.(appointment.id)}
                  disabled={isPending}
                  data-testid={`button-accept-${appointment.id}`}
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onReject?.(appointment.id)}
                  disabled={isPending}
                  data-testid={`button-reject-${appointment.id}`}
                >
                  Reject
                </Button>
              </>
            )}

            {appointment.status === "confirmed" && isUpcoming && (
              <Button
                size="sm"
                onClick={() => onJoinCall?.(appointment.id)}
                data-testid={`button-join-call-${appointment.id}`}
              >
                <Video className="mr-2 h-4 w-4" />
                Join Call
              </Button>
            )}

            {userRole === "patient" && canModify && isUpcoming && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onReschedule?.(appointment.id)}
                  disabled={isPending}
                  data-testid={`button-reschedule-${appointment.id}`}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reschedule
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onCancel?.(appointment.id)}
                  disabled={isPending}
                  data-testid={`button-cancel-${appointment.id}`}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
