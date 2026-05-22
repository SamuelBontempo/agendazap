import { getCurrentProfile } from "@/lib/actions/profile";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "@/components/dashboard/settings-form";

export default async function ConfiguracoesPage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Configurações"
        description="Personalize seu perfil e link de agendamento."
      />
      <SettingsForm profile={profile} />
    </div>
  );
}
