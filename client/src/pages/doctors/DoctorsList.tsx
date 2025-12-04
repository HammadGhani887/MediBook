import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DoctorCard } from "@/components/DoctorCard";
import { PageLoader } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { Search, Filter, X, Stethoscope } from "lucide-react";
import type { DoctorWithDetails, Specialty } from "@shared/schema";

export default function DoctorsList() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialSpecialty = params.get("specialty") || "";
  const initialSearch = params.get("search") || "";

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpecialty);
  const [showFilters, setShowFilters] = useState(false);

  const { data: doctors, isLoading: doctorsLoading } = useQuery<DoctorWithDetails[]>({
    queryKey: ["/api/doctors"],
  });

  const { data: specialties } = useQuery<Specialty[]>({
    queryKey: ["/api/specialties"],
  });

  const filteredDoctors = useMemo(() => {
    if (!doctors) return [];

    return doctors.filter((doctor) => {
      const matchesSearch =
        !searchQuery ||
        `${doctor.user.firstName} ${doctor.user.lastName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        doctor.specialty.name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSpecialty =
        !selectedSpecialty || doctor.specialtyId === selectedSpecialty;

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, searchQuery, selectedSpecialty]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedSpecialty("");
  };

  const hasActiveFilters = searchQuery || selectedSpecialty;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold">Find a Doctor</h1>
        <p className="text-muted-foreground">
          Browse our network of qualified healthcare professionals
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by name or specialty..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-doctors"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="sm:w-auto"
          data-testid="button-toggle-filters"
        >
          <Filter className="mr-2 h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <Badge variant="secondary" className="ml-2">
              1
            </Badge>
          )}
        </Button>
      </div>

      {showFilters && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px]">
                <p className="mb-2 text-sm font-medium">Specialty</p>
                <div className="flex flex-wrap gap-2">
                  {specialties?.map((specialty) => (
                    <Button
                      key={specialty.id}
                      variant={
                        selectedSpecialty === specialty.id
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        setSelectedSpecialty(
                          selectedSpecialty === specialty.id ? "" : specialty.id
                        )
                      }
                      data-testid={`filter-specialty-${specialty.id}`}
                    >
                      {specialty.name}
                    </Button>
                  ))}
                </div>
              </div>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground"
                  data-testid="button-clear-filters"
                >
                  <X className="mr-2 h-4 w-4" />
                  Clear filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {doctorsLoading ? (
        <PageLoader text="Loading doctors..." />
      ) : filteredDoctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title="No doctors found"
          description={
            hasActiveFilters
              ? "Try adjusting your search or filters"
              : "No doctors are available at the moment"
          }
          action={
            hasActiveFilters
              ? { label: "Clear Filters", onClick: clearFilters }
              : undefined
          }
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? "s" : ""} found
          </p>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDoctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
