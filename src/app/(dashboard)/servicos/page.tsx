import { getServices } from "@/lib/actions/services";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceList } from "@/components/dashboard/service-list";

export default async function ServicosPage() {
  const services = await getServices();

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Serviços"
        description="Configure os serviços que seus clientes podem agendar."
      />
      <ServiceList services={services} />
    </div>
  );
}
