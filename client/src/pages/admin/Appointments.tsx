import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { format, parseISO } from "date-fns";
import { Search, Calendar } from "lucide-react";
import type { AppointmentWithDetails } from "@shared/schema";

function AdminAppointmentsContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: appointments, isLoading } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/admin/appointments"],
  });

  const filteredAppointments = appointments?.filter((apt) => {
    const patientName = `${apt.patient.firstName} ${apt.patient.lastName}`.toLowerCase();
    const doctorName = `${apt.doctor.user.firstName} ${apt.doctor.user.lastName}`.toLowerCase();
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      !searchQuery ||
      patientName.includes(query) ||
      doctorName.includes(query);

    const matchesStatus =
      statusFilter === "all" || apt.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">All Appointments</h1>
        <p className="text-muted-foreground">
          View and manage all platform appointments
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Appointments ({appointments?.length || 0})</CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 sm:w-48"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40" data-testid="select-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <PageLoader text="Loading appointments..." />
          ) : !filteredAppointments || filteredAppointments.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No appointments found"
              description={
                searchQuery || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "No appointments have been made yet"
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Fee</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map((apt) => (
                    <TableRow key={apt.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {apt.patient.firstName} {apt.patient.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {apt.patient.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">
                          Dr. {apt.doctor.user.firstName}{" "}
                          {apt.doctor.user.lastName}
                        </p>
                      </TableCell>
                      <TableCell>{apt.doctor.specialty.name}</TableCell>
                      <TableCell>
                        {format(parseISO(apt.date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>{apt.time}</TableCell>
                      <TableCell>
                        <StatusBadge status={apt.status} />
                      </TableCell>
                      <TableCell>${Number(apt.doctor.fee).toFixed(0)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminAppointments() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminAppointmentsContent />
    </ProtectedRoute>
  );
}
