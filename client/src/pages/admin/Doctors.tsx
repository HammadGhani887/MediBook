import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Search, Stethoscope, Trash2, Star } from "lucide-react";
import type { DoctorWithDetails } from "@shared/schema";

function AdminDoctorsContent() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: doctors, isLoading } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/admin/doctors"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/doctors/${id}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Doctor deleted",
        description: "The doctor has been removed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/doctors"] });
      setDeleteId(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete",
        variant: "destructive",
      });
    },
  });

  const filteredDoctors = doctors?.filter((doctor) => {
    const fullName = `${doctor.user.firstName} ${doctor.user.lastName}`.toLowerCase();
    const specialty = doctor.specialty.name.toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || specialty.includes(query);
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Doctors</h1>
          <p className="text-muted-foreground">
            View and manage all registered doctors
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>All Doctors ({doctors?.length || 0})</CardTitle>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search doctors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-doctors"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <PageLoader text="Loading doctors..." />
          ) : !filteredDoctors || filteredDoctors.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No doctors found"
              description={
                searchQuery
                  ? "Try adjusting your search"
                  : "No doctors have registered yet"
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDoctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage
                              src={doctor.user.avatar}
                              alt={doctor.user.firstName}
                            />
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {getInitials(
                                doctor.user.firstName,
                                doctor.user.lastName
                              )}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              Dr. {doctor.user.firstName} {doctor.user.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {doctor.user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {doctor.specialty.name}
                        </Badge>
                      </TableCell>
                      <TableCell>{doctor.experience} years</TableCell>
                      <TableCell>${Number(doctor.fee).toFixed(0)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>{Number(doctor.rating).toFixed(1)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={doctor.isAvailable ? "default" : "secondary"}
                          className={
                            doctor.isAvailable
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                              : ""
                          }
                        >
                          {doctor.isAvailable ? "Available" : "Unavailable"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(doctor.id)}
                          data-testid={`button-delete-${doctor.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Doctor?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove the
              doctor from the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function AdminDoctors() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDoctorsContent />
    </ProtectedRoute>
  );
}
