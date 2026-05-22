import Link from "next/link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar, Copy, ExternalLink, Users } from "lucide-react";
import { getDashboardStats } from "@/lib/actions/appointments";
import { getCurrentProfile } from "@/lib/actions/profile";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyLinkButton } from "@/components/dashboard/copy-link-button";
import { APPOINTMENT_STATUS_LABELS } from "@/types/database";

export default async function DashboardPage() {
  const [profile, stats] = await Promise.all([
    getCurrentProfile(),
    getDashboardStats(),
  ]);

  if (!profile || !stats) return null;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const publicUrl = `${appUrl}/${profile.slug}`;

  const statusVariant = (status: string) => {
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

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={`Olá, ${profile.professional_name || profile.business_name}!`}
        description="Acompanhe seus agendamentos e compartilhe seu link."
        action={
          <div className="flex gap-2">
            <CopyLinkButton url={publicUrl} />
            <Button variant="outline" asChild>
              <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
                Abrir página
              </a>
            </Button>
          </div>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Agendamentos hoje"
          value={stats.todayAppointments.length}
          icon={Calendar}
        />
        <StatCard
          title="Total de clientes"
          value={stats.totalCustomers}
          icon={Users}
        />
        <StatCard
          title="Agendamentos totais"
          value={stats.totalAppointments}
          icon={Copy}
          className="sm:col-span-2 lg:col-span-1"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Hoje</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/agendamentos">Ver todos</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.todayAppointments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nenhum agendamento para hoje
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.todayAppointments.map((apt) => (
                  <li
                    key={apt.id}
                    className="flex items-center justify-between rounded-xl border p-3"
                  >
                    <div>
                      <p className="font-medium">{apt.customer_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {apt.service?.name ?? "Serviço"} ·{" "}
                        {format(new Date(apt.start_at), "HH:mm")}
                      </p>
                    </div>
                    <Badge variant={statusVariant(apt.status)}>
                      {APPOINTMENT_STATUS_LABELS[apt.status as keyof typeof APPOINTMENT_STATUS_LABELS]}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Próximos agendamentos</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.upcomingAppointments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nenhum agendamento futuro
              </p>
            ) : (
              <ul className="space-y-3">
                {stats.upcomingAppointments.map((apt) => (
                  <li
                    key={apt.id}
                    className="flex items-center justify-between rounded-xl border p-3"
                  >
                    <div>
                      <p className="font-medium">{apt.customer_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(apt.start_at), "dd/MM 'às' HH:mm", {
                          locale: ptBR,
                        })}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {apt.service?.name ?? "—"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
