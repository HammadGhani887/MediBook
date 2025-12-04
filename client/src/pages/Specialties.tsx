import { useQuery } from "@tanstack/react-query";
import { SpecialtyCard } from "@/components/SpecialtyCard";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { Stethoscope } from "lucide-react";
import type { Specialty } from "@shared/schema";

export default function Specialties() {
  const { data: specialties, isLoading } = useQuery<Specialty[]>({
    queryKey: ["/api/specialties"],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold">Medical Specialties</h1>
        <p className="text-muted-foreground">
          Browse all available medical specialties and find the right specialist for your needs
        </p>
      </div>

      {isLoading ? (
        <PageLoader text="Loading specialties..." />
      ) : !specialties || specialties.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No specialties found"
          description="No medical specialties are available at the moment"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {specialties.map((specialty) => (
            <SpecialtyCard key={specialty.id} specialty={specialty} />
          ))}
        </div>
      )}
    </div>
  );
}
