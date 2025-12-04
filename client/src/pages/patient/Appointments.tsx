import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentCard } from "@/components/AppointmentCard";
import { RescheduleModal } from "@/components/RescheduleModal";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { Calendar, Stethoscope } from "lucide-react";
import type { AppointmentWithDetails } from "@shared/schema";

function PatientAppointmentsContent() {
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

  const handleJoinCall = (id: string) => {
    setLocation(`/video/${id}`);
  };

  const renderAppointmentList = (appointmentList: AppointmentWithDetails[]) => {
    if (appointmentList.length === 0) {
      return (
        <EmptyState
          icon={Calendar}
          title="No appointments"
          description="No appointments in this category"
          action={{
            label: "Book Appointment",
            onClick: () => setLocation("/doctors"),
          }}
        />
      );
    }

    return (
      <div className="space-y-4">
        {appointmentList.map((appointment) => (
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
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Appointments</h1>
          <p className="text-muted-foreground">
            View and manage all your appointments
          </p>
        </div>
        <Button onClick={() => setLocation("/doctors")} data-testid="button-book">
          <Stethoscope className="mr-2 h-4 w-4" />
          Book New Appointment
        </Button>
      </div>

      {isLoading ? (
        <PageLoader text="Loading appointments..." />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upcoming">
              <TabsList className="mb-6">
                <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                  Upcoming ({upcomingAppointments.length})
                </TabsTrigger>
                <TabsTrigger value="past" data-testid="tab-past">
                  Past ({pastAppointments.length})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="upcoming">
                {renderAppointmentList(upcomingAppointments)}
              </TabsContent>
              <TabsContent value="past">
                {renderAppointmentList(pastAppointments)}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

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

export default function PatientAppointments() {
  return (
    <ProtectedRoute allowedRoles={["patient"]}>
      <PatientAppointmentsContent />
    </ProtectedRoute>
  );
}
