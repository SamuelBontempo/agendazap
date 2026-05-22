import { getCustomers } from "@/lib/actions/customers";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { formatPhone } from "@/lib/utils";
import { Users } from "lucide-react";

export default async function ClientesPage() {
  const customers = await getCustomers();

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Clientes"
        description="Clientes são cadastrados automaticamente ao agendar."
      />
      {customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum cliente ainda"
          description="Quando alguém agendar pela sua página pública, aparecerá aqui."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Card key={customer.id}>
              <CardContent className="p-4">
                <p className="font-semibold">{customer.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatPhone(customer.phone)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
