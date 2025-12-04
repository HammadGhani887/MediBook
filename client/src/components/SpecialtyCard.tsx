import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import {
  Heart,
  Brain,
  Bone,
  Eye,
  Baby,
  Stethoscope,
  Activity,
  Pill,
} from "lucide-react";
import type { Specialty } from "@shared/schema";

interface SpecialtyCardProps {
  specialty: Specialty;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  heart: Heart,
  brain: Brain,
  bone: Bone,
  eye: Eye,
  baby: Baby,
  stethoscope: Stethoscope,
  activity: Activity,
  pill: Pill,
};

export function SpecialtyCard({ specialty }: SpecialtyCardProps) {
  const IconComponent = iconMap[specialty.icon] || Stethoscope;

  return (
    <Link href={`/doctors?specialty=${specialty.id}`}>
      <Card
        className="cursor-pointer transition-all duration-200 hover:shadow-md hover-elevate"
        data-testid={`card-specialty-${specialty.id}`}
      >
        <CardContent className="flex flex-col items-center p-6 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <IconComponent className="h-7 w-7 text-primary" />
          </div>
          <h3 className="font-medium">{specialty.name}</h3>
          {specialty.description && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
              {specialty.description}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
