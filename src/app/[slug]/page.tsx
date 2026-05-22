import { notFound } from "next/navigation";
import { getPublicProfile } from "@/lib/actions/appointments";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { Calendar } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await getPublicProfile(slug);
  if (!data) return { title: "Não encontrado" };
  return {
    title: `Agendar — ${data.profile.business_name}`,
    description: `Agende online com ${data.profile.business_name}`,
  };
}

export default async function PublicBookingPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getPublicProfile(slug);

  if (!data) notFound();

  const { profile, services } = data;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="mx-auto max-w-lg px-4 py-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.business_name}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <Calendar className="h-8 w-8" />
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {profile.business_name}
          </h1>
          {profile.professional_name && (
            <p className="mt-1 text-muted-foreground">
              {profile.professional_name}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-8">
        {services.length === 0 ? (
          <div className="rounded-2xl border bg-card p-8 text-center">
            <p className="text-muted-foreground">
              Este profissional ainda não configurou serviços para agendamento.
            </p>
          </div>
        ) : (
          <BookingWizard profile={profile} services={services} />
        )}
      </main>

      <footer className="py-8 text-center text-xs text-muted-foreground">
        Agendamento via{" "}
        <a href="/" className="font-medium text-primary hover:underline">
          AgendaZap
        </a>
      </footer>
    </div>
  );
}
