import { getAvailability, getBlockedTimes } from "@/lib/actions/availability";
import { PageHeader } from "@/components/shared/page-header";
import { AvailabilityForm } from "@/components/dashboard/availability-form";

export default async function HorariosPage() {
  const [availability, blockedTimes] = await Promise.all([
    getAvailability(),
    getBlockedTimes(),
  ]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Horários"
        description="Defina seu expediente e bloqueie horários indisponíveis."
      />
      <AvailabilityForm
        availability={availability}
        blockedTimes={blockedTimes}
      />
    </div>
  );
}
