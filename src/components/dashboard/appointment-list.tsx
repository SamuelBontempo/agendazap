"use client";

import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { updateAppointmentStatus } from "@/lib/actions/appointments";
import { formatPhone } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  APPOINTMENT_STATUS_LABELS,
  type Appointment,
  type AppointmentStatus,
} from "@/types/database";

const statusVariant = (status: AppointmentStatus) => {
  switch (status) {
    case "confirmed":
      return "success" as const;
    case "pending":
      return "warning" as const;
    case "cancelled":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
};

export function AppointmentList({
  appointments,
}: {
  appointments: (Appointment & { service?: { name: string } | null })[];
}) {
  async function handleStatus(id: string, status: string) {
    const result = await updateAppointmentStatus(id, status);
    if (result.error) toast.error(result.error);
    else toast.success("Status atualizado");
  }

  return (
    <div className="space-y-3">
      {appointments.map((apt) => (
        <Card key={apt.id}>
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{apt.customer_name}</p>
                <Badge variant={statusVariant(apt.status)}>
                  {APPOINTMENT_STATUS_LABELS[apt.status]}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {apt.service?.name ?? "Serviço"} ·{" "}
                {format(new Date(apt.start_at), "EEEE, d/MM 'às' HH:mm", {
                  locale: ptBR,
                })}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatPhone(apt.customer_phone)}
              </p>
            </div>
            {(apt.status === "pending" || apt.status === "confirmed") && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatus(apt.id, "completed")}
                >
                  Concluir
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatus(apt.id, "cancelled")}
                >
                  Cancelar
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
