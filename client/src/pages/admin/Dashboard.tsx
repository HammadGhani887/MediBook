import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/LoadingSpinner";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import {
  Users,
  Stethoscope,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import type { AppointmentWithDetails, DoctorWithDetails, User } from "@shared/schema";

interface Analytics {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  revenueThisMonth: number;
}

function AdminDashboardContent() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery<Analytics>({
    queryKey: ["/api/admin/analytics"],
  });

  const { data: appointments } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/admin/appointments"],
  });

  const { data: doctors } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/admin/doctors"],
  });

  const recentAppointments = appointments?.slice(0, 5) || [];

  const stats = [
    {
      label: "Total Doctors",
      value: analytics?.totalDoctors || 0,
      icon: Stethoscope,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-900/30",
      link: "/admin/doctors",
    },
    {
      label: "Total Patients",
      value: analytics?.totalPatients || 0,
      icon: Users,
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-100 dark:bg-green-900/30",
      link: "/admin/patients",
    },
    {
      label: "Total Appointments",
      value: analytics?.totalAppointments || 0,
      icon: Calendar,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-100 dark:bg-purple-900/30",
      link: "/admin/appointments",
    },
    {
      label: "Revenue This Month",
      value: `$${(analytics?.revenueThisMonth || 0).toFixed(0)}`,
      icon: DollarSign,
      color: "text-yellow-600 dark:text-yellow-400",
      bg: "bg-yellow-100 dark:bg-yellow-900/30",
    },
  ];

  const secondaryStats = [
    {
      label: "Pending Appointments",
      value: analytics?.pendingAppointments || 0,
      icon: Clock,
      trend: "+12%",
    },
    {
      label: "Completed Appointments",
      value: analytics?.completedAppointments || 0,
      icon: CheckCircle,
      trend: "+8%",
    },
  ];

  if (analyticsLoading) {
    return <PageLoader text="Loading dashboard..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your healthcare platform
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="overflow-visible hover-elevate">
            {stat.link ? (
              <Link href={stat.link}>
                <CardContent className="p-6 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className={`rounded-lg p-3 ${stat.bg}`}>
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            ) : (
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
            )}
          </Card>
        ))}
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        {secondaryStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-muted p-3">
                    <stat.icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm font-medium">{stat.trend}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle>Recent Appointments</CardTitle>
            <Link href="/admin/appointments">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAppointments.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No appointments yet
                </p>
              ) : (
                recentAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">
                        {apt.patient.firstName} {apt.patient.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Dr. {apt.doctor.user.firstName} {apt.doctor.user.lastName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">{apt.date}</p>
                      <p className="text-xs text-muted-foreground">{apt.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <CardTitle>Top Doctors</CardTitle>
            <Link href="/admin/doctors">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {!doctors || doctors.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">
                  No doctors registered yet
                </p>
              ) : (
                doctors.slice(0, 5).map((doctor) => (
                  <div
                    key={doctor.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">
                        Dr. {doctor.user.firstName} {doctor.user.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {doctor.specialty.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {Number(doctor.rating).toFixed(1)} rating
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {doctor.reviewCount} reviews
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/doctors">
          <Card className="cursor-pointer overflow-visible hover-elevate">
            <CardContent className="flex items-center gap-4 p-4">
              <Stethoscope className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">Manage Doctors</p>
                <p className="text-sm text-muted-foreground">
                  Add, edit, delete doctors
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/patients">
          <Card className="cursor-pointer overflow-visible hover-elevate">
            <CardContent className="flex items-center gap-4 p-4">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">Manage Patients</p>
                <p className="text-sm text-muted-foreground">
                  View patient records
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/specialties">
          <Card className="cursor-pointer overflow-visible hover-elevate">
            <CardContent className="flex items-center gap-4 p-4">
              <Calendar className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">Manage Specialties</p>
                <p className="text-sm text-muted-foreground">
                  Configure specialties
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/appointments">
          <Card className="cursor-pointer overflow-visible hover-elevate">
            <CardContent className="flex items-center gap-4 p-4">
              <CheckCircle className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">All Appointments</p>
                <p className="text-sm text-muted-foreground">
                  View all bookings
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
