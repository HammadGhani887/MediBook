import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { TimeSlotPicker } from "@/components/TimeSlotPicker";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { Loader2, CalendarDays, Clock } from "lucide-react";
import type { AppointmentWithDetails } from "@shared/schema";

interface RescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: AppointmentWithDetails;
  availableSlots: string[];
  bookedSlots?: string[];
  onConfirm: (data: { date: string; time: string }) => void;
  isLoading?: boolean;
  onDateChange?: (date: Date) => void;
}

export function RescheduleModal({
  isOpen,
  onClose,
  appointment,
  availableSlots,
  bookedSlots = [],
  onConfirm,
  isLoading,
  onDateChange,
}: RescheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"date" | "time">("date");

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedTime(null);
    if (date) {
      onDateChange?.(date);
      setStep("time");
    }
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onConfirm({
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
      });
    }
  };

  const handleClose = () => {
    setSelectedDate(undefined);
    setSelectedTime(null);
    setStep("date");
    onClose();
  };

  const today = startOfDay(new Date());
  const maxDate = addDays(today, 30);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            Select a new date and time for your appointment with Dr.{" "}
            {appointment.doctor.user.firstName} {appointment.doctor.user.lastName}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg bg-muted/50 p-3 text-sm">
          <p className="text-muted-foreground">Current appointment:</p>
          <p className="font-medium">
            {format(new Date(appointment.date), "EEEE, MMMM d, yyyy")} at{" "}
            {appointment.time}
          </p>
        </div>

        {step === "date" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CalendarDays className="h-4 w-4" />
              Select New Date
            </div>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              disabled={(date) =>
                isBefore(date, today) ||
                isBefore(maxDate, date) ||
                date.getDay() === 0
              }
              className="rounded-md border mx-auto"
              data-testid="calendar-reschedule"
            />
          </div>
        )}

        {step === "time" && selectedDate && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Clock className="h-4 w-4" />
                Select New Time
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep("date")}
              >
                Change Date
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              {format(selectedDate, "EEEE, MMMM d, yyyy")}
            </p>
            <TimeSlotPicker
              slots={availableSlots}
              selectedSlot={selectedTime}
              onSelect={setSelectedTime}
              bookedSlots={bookedSlots}
            />
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedDate || !selectedTime || isLoading}
            data-testid="button-confirm-reschedule"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Rescheduling...
              </>
            ) : (
              "Confirm Reschedule"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
