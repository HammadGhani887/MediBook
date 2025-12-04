import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { SpecialtyCard } from "@/components/SpecialtyCard";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Plus, Stethoscope, Loader2, Trash2, Edit } from "lucide-react";
import type { Specialty } from "@shared/schema";

const specialtySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  icon: z.string().min(1, "Please select an icon"),
  description: z.string().optional(),
});

type SpecialtyFormData = z.infer<typeof specialtySchema>;

const ICON_OPTIONS = [
  { value: "heart", label: "Heart" },
  { value: "brain", label: "Brain" },
  { value: "bone", label: "Bone" },
  { value: "eye", label: "Eye" },
  { value: "baby", label: "Baby" },
  { value: "stethoscope", label: "Stethoscope" },
  { value: "activity", label: "Activity" },
  { value: "pill", label: "Pill" },
];

function AdminSpecialtiesContent() {
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSpecialty, setEditingSpecialty] = useState<Specialty | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: specialties, isLoading } = useQuery<Specialty[]>({
    queryKey: ["/api/specialties"],
  });

  const form = useForm<SpecialtyFormData>({
    resolver: zodResolver(specialtySchema),
    defaultValues: {
      name: "",
      icon: "",
      description: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: SpecialtyFormData) => {
      return apiRequest("POST", "/api/specialties", data);
    },
    onSuccess: () => {
      toast({
        title: "Specialty created",
        description: "The specialty has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/specialties"] });
      handleCloseForm();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: SpecialtyFormData;
    }) => {
      return apiRequest("PUT", `/api/specialties/${id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Specialty updated",
        description: "The specialty has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/specialties"] });
      handleCloseForm();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/specialties/${id}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Specialty deleted",
        description: "The specialty has been removed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/specialties"] });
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

  const handleOpenForm = (specialty?: Specialty) => {
    if (specialty) {
      setEditingSpecialty(specialty);
      form.reset({
        name: specialty.name,
        icon: specialty.icon,
        description: specialty.description || "",
      });
    } else {
      setEditingSpecialty(null);
      form.reset({ name: "", icon: "", description: "" });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingSpecialty(null);
    form.reset();
  };

  const onSubmit = (data: SpecialtyFormData) => {
    if (editingSpecialty) {
      updateMutation.mutate({ id: editingSpecialty.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manage Specialties</h1>
          <p className="text-muted-foreground">
            Configure medical specialties available on the platform
          </p>
        </div>
        <Button onClick={() => handleOpenForm()} data-testid="button-add-specialty">
          <Plus className="mr-2 h-4 w-4" />
          Add Specialty
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Specialties ({specialties?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <PageLoader text="Loading specialties..." />
          ) : !specialties || specialties.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No specialties found"
              description="Add your first medical specialty"
              action={{
                label: "Add Specialty",
                onClick: () => handleOpenForm(),
              }}
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {specialties.map((specialty) => (
                <div key={specialty.id} className="relative group">
                  <SpecialtyCard specialty={specialty} />
                  <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.preventDefault();
                        handleOpenForm(specialty);
                      }}
                      data-testid={`button-edit-${specialty.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.preventDefault();
                        setDeleteId(specialty.id);
                      }}
                      data-testid={`button-delete-${specialty.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={handleCloseForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingSpecialty ? "Edit Specialty" : "Add Specialty"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Cardiology"
                        {...field}
                        data-testid="input-specialty-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icon</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-icon">
                          <SelectValue placeholder="Select an icon" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ICON_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Brief description of the specialty..."
                        rows={3}
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseForm}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending} data-testid="button-save">
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Specialty?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Doctors with this specialty will
              need to be reassigned.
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

export default function AdminSpecialties() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminSpecialtiesContent />
    </ProtectedRoute>
  );
}
