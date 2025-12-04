import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { PageLoader } from "@/components/LoadingSpinner";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, Clock, Save } from "lucide-react";
import type { Availability } from "@shared/schema";

const DAYS_OF_WEEK = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
];

interface DaySchedule {
  isActive: boolean;
  startTime: string;
  endTime: string;
}

function DoctorAvailabilityContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const doctorId = user?.doctorProfile?.id;

  const [schedule, setSchedule] = useState<Record<number, DaySchedule>>(() => {
    const initial: Record<number, DaySchedule> = {};
    DAYS_OF_WEEK.forEach((day) => {
      initial[day.value] = {
        isActive: day.value >= 1 && day.value <= 5,
        startTime: "09:00",
        endTime: "17:00",
      };
    });
    return initial;
  });

  const { data: availability, isLoading } = useQuery<Availability[]>({
    queryKey: ["/api/doctors", doctorId, "availability"],
    enabled: !!doctorId,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Availability[]) => {
      return apiRequest("PUT", `/api/doctors/${doctorId}/availability`, data);
    },
    onSuccess: () => {
      toast({
        title: "Availability updated",
        description: "Your schedule has been saved successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/doctors", doctorId, "availability"],
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update",
        variant: "destructive",
      });
    },
  });

  const handleDayToggle = (day: number) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], isActive: !prev[day].isActive },
    }));
  };

  const handleTimeChange = (
    day: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleSave = () => {
    const availabilityData: Availability[] = [];
    Object.entries(schedule).forEach(([day, config]) => {
      if (config.isActive) {
        availabilityData.push({
          id: `${doctorId}-${day}`,
          doctorId: doctorId!,
          dayOfWeek: parseInt(day),
          startTime: config.startTime,
          endTime: config.endTime,
          isActive: true,
        });
      }
    });
    updateMutation.mutate(availabilityData);
  };

  if (isLoading) {
    return <PageLoader text="Loading availability..." />;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Manage Availability</h1>
        <p className="text-muted-foreground">
          Set your weekly schedule for patient appointments
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Weekly Schedule
          </CardTitle>
          <CardDescription>
            Configure your available hours for each day of the week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {DAYS_OF_WEEK.map((day) => (
              <div
                key={day.value}
                className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3 sm:w-40">
                  <Switch
                    checked={schedule[day.value].isActive}
                    onCheckedChange={() => handleDayToggle(day.value)}
                    data-testid={`switch-${day.label.toLowerCase()}`}
                  />
                  <Label className="font-medium">{day.label}</Label>
                </div>

                {schedule[day.value].isActive ? (
                  <div className="flex flex-1 flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm text-muted-foreground">
                        From
                      </Label>
                      <select
                        value={schedule[day.value].startTime}
                        onChange={(e) =>
                          handleTimeChange(day.value, "startTime", e.target.value)
                        }
                        className="rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        data-testid={`select-start-${day.label.toLowerCase()}`}
                      >
                        {TIME_SLOTS.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-sm text-muted-foreground">To</Label>
                      <select
                        value={schedule[day.value].endTime}
                        onChange={(e) =>
                          handleTimeChange(day.value, "endTime", e.target.value)
                        }
                        className="rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        data-testid={`select-end-${day.label.toLowerCase()}`}
                      >
                        {TIME_SLOTS.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">
                    Not available
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              data-testid="button-save-availability"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DoctorAvailability() {
  return (
    <ProtectedRoute allowedRoles={["doctor"]}>
      <DoctorAvailabilityContent />
    </ProtectedRoute>
  );
}
