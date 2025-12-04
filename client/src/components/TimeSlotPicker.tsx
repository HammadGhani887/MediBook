import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TimeSlotPickerProps {
  slots: string[];
  selectedSlot: string | null;
  onSelect: (slot: string) => void;
  bookedSlots?: string[];
}

export function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelect,
  bookedSlots = [],
}: TimeSlotPickerProps) {
  const isBooked = (slot: string) => bookedSlots.includes(slot);

  if (slots.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No available time slots for this date
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((slot) => {
        const booked = isBooked(slot);
        const selected = selectedSlot === slot;

        return (
          <Button
            key={slot}
            type="button"
            variant={selected ? "default" : "outline"}
            size="sm"
            disabled={booked}
            onClick={() => onSelect(slot)}
            className={cn(
              "text-sm",
              booked && "cursor-not-allowed opacity-50"
            )}
            data-testid={`button-slot-${slot.replace(":", "-")}`}
          >
            {slot}
          </Button>
        );
      })}
    </div>
  );
}
