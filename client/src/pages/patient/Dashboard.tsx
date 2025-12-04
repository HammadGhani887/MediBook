import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AppointmentCard } from "@/components/AppointmentCard";
import { RescheduleModal } from "@/components/RescheduleModal";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Stethoscope,
  ArrowRight,
} from "lucide-react";
import type { AppointmentWithDetails } from "@shared/schema";

function PatientDashboardContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [rescheduleAppointment, setRescheduleAppointment] =
    useState<AppointmentWithDetails | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data: appointments, isLoading } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments"],
  });

  const { data: availableSlots = [] } = useQuery<string[]>({
    queryKey: [
      "/api/doctors",
      rescheduleAppointment?.doctorId,
      "slots",
      selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
    ],
    enabled: !!rescheduleAppointment && !!selectedDate,
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/appointments/${id}/cancel`, {});
    },
    onSuccess: () => {
      toast({
        title: "Appointment cancelled",
        description: "Your appointment has been cancelled successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to cancel",
        variant: "destructive",
      });
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: { date: string; time: string };
    }) => {
      return apiRequest("PUT", `/api/appointments/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Appointment rescheduled",
        description: "Your appointment has been rescheduled successfully.",
      });
      setRescheduleAppointment(null);
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to reschedule",
        variant: "destructive",
      });
    },
  });

  const upcomingAppointments =
    appointments?.filter(
      (apt) =>
        ["pending", "confirmed"].includes(apt.status) &&
        new Date(apt.date) >= new Date()
    ) || [];

  const pastAppointments =
    appointments?.filter(
      (apt) =>
        ["completed", "cancelled", "rejected"].includes(apt.status) ||
        new Date(apt.date) < new Date()
    ) || [];

  const stats = [
    {
      label: "Upcoming",
      value: upcomingAppointments.length,
      icon: Calendar,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Completed",
      value:
        appointments?.filter((apt) => apt.status === "completed").length || 0,
      icon: CheckCircle,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Cancelled",
      value:
        appointments?.filter((apt) => apt.status === "cancelled").length || 0,
      icon: XCircle,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-100 dark:bg-red-900/30",
    },
    {
      label: "Pending",
      value:
        appointments?.filter((apt) => apt.status === "pending").length || 0,
      icon: Clock,
      color: "text-yellow-600 dark:text-yellow-400",
      bg: "bg-yellow-100 dark:bg-yellow-900/30",
    },
  ];

  const handleJoinCall = (id: string) => {
    setLocation(`/video/${id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome, {user?.firstName || "Patient"}!
          </h1>
          <p className="text-muted-foreground">
            Manage your appointments and health records
          </p>
        </div>
        <Link href="/doctors">
          <Button data-testid="button-book-new">
            <Stethoscope className="mr-2 h-4 w-4" />
            Book Appointment
          </Button>
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-lg p-3 ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle>Upcoming Appointments</CardTitle>
            <Link href="/patient/appointments">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <PageLoader text="Loading appointments..." />
            ) : upcomingAppointments.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming appointments"
                description="You don't have any scheduled appointments"
                action={{
                  label: "Book Appointment",
                  onClick: () => setLocation("/doctors"),
                }}
              />
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.slice(0, 3).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    userRole="patient"
                    onCancel={(id) => cancelMutation.mutate(id)}
                    onReschedule={(id) => {
                      const apt = appointments?.find((a) => a.id === id);
                      if (apt) setRescheduleAppointment(apt);
                    }}
                    onJoinCall={handleJoinCall}
                    isPending={cancelMutation.isPending}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {pastAppointments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Past Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pastAppointments.slice(0, 3).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    userRole="patient"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {rescheduleAppointment && (
        <RescheduleModal
          isOpen={!!rescheduleAppointment}
          onClose={() => setRescheduleAppointment(null)}
          appointment={rescheduleAppointment}
          availableSlots={availableSlots}
          onConfirm={(data) =>
            rescheduleMutation.mutate({ id: rescheduleAppointment.id, data })
          }
          isLoading={rescheduleMutation.isPending}
          onDateChange={setSelectedDate}
        />
      )}
    </div>
  );
}

export default function PatientDashboard() {
  return (
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientDashboardContent />
    </ProtectedRoute>
  );
}
