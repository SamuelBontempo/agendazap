import { getAppointments } from "@/lib/actions/appointments";
import { PageHeader } from "@/components/shared/page-header";
import { AppointmentList } from "@/components/dashboard/appointment-list";
import { EmptyState } from "@/components/shared/empty-state";
import { Calendar } from "lucide-react";

export default async function AgendamentosPage() {
  const appointments = await getAppointments({
    from: new Date().toISOString(),
  });

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Agendamentos"
        description="Gerencie todos os seus agendamentos futuros."
      />
      {appointments.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Nenhum agendamento"
          description="Compartilhe seu link público para começar a receber agendamentos."
        />
      ) : (
        <AppointmentList appointments={appointments} />
      )}
    </div>
  );
}
