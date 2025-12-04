import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AppointmentCard } from "@/components/AppointmentCard";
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
  Users,
  DollarSign,
  ArrowRight,
  Settings,
} from "lucide-react";
import type { AppointmentWithDetails } from "@shared/schema";

function DoctorDashboardContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: appointments, isLoading } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: string;
    }) => {
      return apiRequest("PUT", `/api/appointments/${id}`, { status });
    },
    onSuccess: (_, variables) => {
      const action = variables.status === "confirmed" ? "accepted" : "rejected";
      toast({
        title: `Appointment ${action}`,
        description: `The appointment has been ${action} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update",
        variant: "destructive",
      });
    },
  });

  const today = format(new Date(), "yyyy-MM-dd");
  const todayAppointments =
    appointments?.filter((apt) => apt.date === today) || [];

  const pendingAppointments =
    appointments?.filter((apt) => apt.status === "pending") || [];

  const upcomingAppointments =
    appointments?.filter(
      (apt) =>
        ["pending", "confirmed"].includes(apt.status) &&
        new Date(apt.date) >= new Date()
    ) || [];

  const totalEarnings =
    appointments
      ?.filter((apt) => apt.status === "completed")
      .reduce((sum, apt) => sum + Number(apt.doctor?.fee || 0), 0) || 0;

  const stats = [
    {
      label: "Today's Appointments",
      value: todayAppointments.length,
      icon: Calendar,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Pending Requests",
      value: pendingAppointments.length,
      icon: Clock,
      color: "text-yellow-600 dark:text-yellow-400",
      bg: "bg-yellow-100 dark:bg-yellow-900/30",
    },
    {
      label: "Total Patients",
      value: new Set(appointments?.map((apt) => apt.patientId)).size,
      icon: Users,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Total Earnings",
      value: `$${totalEarnings.toFixed(0)}`,
      icon: DollarSign,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-100 dark:bg-purple-900/30",
    },
  ];

  const handleAccept = (id: string) => {
    updateStatusMutation.mutate({ id, status: "confirmed" });
  };

  const handleReject = (id: string) => {
    updateStatusMutation.mutate({ id, status: "rejected" });
  };

  const handleJoinCall = (id: string) => {
    setLocation(`/video/${id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome, Dr. {user?.firstName || "Doctor"}!
          </h1>
          <p className="text-muted-foreground">
            Manage your appointments and patient schedule
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/doctor/availability">
            <Button variant="outline" data-testid="button-availability">
              <Settings className="mr-2 h-4 w-4" />
              Manage Availability
            </Button>
          </Link>
        </div>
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Pending Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <PageLoader text="Loading..." />
            ) : pendingAppointments.length === 0 ? (
              <EmptyState
                icon={CheckCircle}
                title="All caught up!"
                description="No pending appointment requests"
              />
            ) : (
              <div className="space-y-4">
                {pendingAppointments.slice(0, 5).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    userRole="doctor"
                    onAccept={handleAccept}
                    onReject={handleReject}
                    isPending={updateStatusMutation.isPending}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Schedule
            </CardTitle>
            <Link href="/doctor/appointments">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <PageLoader text="Loading..." />
            ) : todayAppointments.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No appointments today"
                description="Enjoy your day off!"
              />
            ) : (
              <div className="space-y-4">
                {todayAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    userRole="doctor"
                    onAccept={handleAccept}
                    onReject={handleReject}
                    onJoinCall={handleJoinCall}
                    isPending={updateStatusMutation.isPending}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {upcomingAppointments.length > 0 && (
        <Card className="mt-6">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle>Upcoming Appointments</CardTitle>
            <Link href="/doctor/appointments">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingAppointments.slice(0, 5).map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  userRole="doctor"
                  onAccept={handleAccept}
                  onReject={handleReject}
                  onJoinCall={handleJoinCall}
                  isPending={updateStatusMutation.isPending}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function DoctorDashboard() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorDashboardContent />
    </ProtectedRoute>
  );
}
