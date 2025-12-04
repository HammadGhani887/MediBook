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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { TimeSlotPicker } from "@/components/TimeSlotPicker";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { Loader2, CalendarDays, Clock, Check } from "lucide-react";
import type { DoctorWithDetails } from "@shared/schema";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: DoctorWithDetails;
  availableSlots: string[];
  bookedSlots?: string[];
  onConfirm: (data: { date: string; time: string; reason: string }) => void;
  isLoading?: boolean;
  onDateChange?: (date: Date) => void;
}

export function BookingModal({
  isOpen,
  onClose,
  doctor,
  availableSlots,
  bookedSlots = [],
  onConfirm,
  isLoading,
  onDateChange,
}: BookingModalProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [step, setStep] = useState<"date" | "time" | "confirm">("date");

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedTime(null);
    if (date) {
      onDateChange?.(date);
      setStep("time");
    }
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep("confirm");
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onConfirm({
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
        reason,
      });
    }
  };

  const handleClose = () => {
    setSelectedDate(undefined);
    setSelectedTime(null);
    setReason("");
    setStep("date");
    onClose();
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const today = startOfDay(new Date());
  const maxDate = addDays(today, 30);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Book Appointment</DialogTitle>
          <DialogDescription>
            Schedule a consultation with Dr. {doctor.user.firstName}{" "}
            {doctor.user.lastName}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 rounded-lg border p-3">
          <Avatar className="h-12 w-12">
            <AvatarImage
              src={doctor.user.avatar}
              alt={`Dr. ${doctor.user.firstName} ${doctor.user.lastName}`}
            />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {getInitials(doctor.user.firstName, doctor.user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">
              Dr. {doctor.user.firstName} {doctor.user.lastName}
            </p>
            <p className="text-sm text-muted-foreground">
              {doctor.specialty.name} - ${Number(doctor.fee).toFixed(0)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 border-b pb-4">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
              step === "date"
                ? "bg-primary text-primary-foreground"
                : selectedDate
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {selectedDate ? <Check className="h-4 w-4" /> : 1}
          </div>
          <div className="h-px flex-1 bg-border" />
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
              step === "time"
                ? "bg-primary text-primary-foreground"
                : selectedTime
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {selectedTime ? <Check className="h-4 w-4" /> : 2}
          </div>
          <div className="h-px flex-1 bg-border" />
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
              step === "confirm"
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            3
          </div>
        </div>

        {step === "date" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CalendarDays className="h-4 w-4" />
              Select a Date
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
              data-testid="calendar-date-picker"
            />
          </div>
        )}

        {step === "time" && selectedDate && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Clock className="h-4 w-4" />
                Select a Time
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
              onSelect={handleTimeSelect}
              bookedSlots={bookedSlots}
            />
          </div>
        )}

        {step === "confirm" && selectedDate && selectedTime && (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted/50 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <span>{format(selectedDate, "EEEE, MMMM d, yyyy")}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{selectedTime}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for visit (optional)</Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe your symptoms or reason for consultation..."
                rows={3}
                data-testid="textarea-reason"
              />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          {step !== "date" && (
            <Button
              variant="outline"
              onClick={() =>
                setStep(step === "confirm" ? "time" : "date")
              }
            >
              Back
            </Button>
          )}
          {step === "confirm" && (
            <Button
              onClick={handleConfirm}
              disabled={isLoading}
              data-testid="button-confirm-booking"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Booking...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
