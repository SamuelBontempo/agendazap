"use client";

import { useState } from "react";
import { Pencil, Plus, Scissors, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { deleteService } from "@/lib/actions/services";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ServiceForm } from "./service-form";
import type { Service } from "@/types/database";

export function ServiceList({ services }: { services: Service[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("Excluir este serviço?")) return;
    const result = await deleteService(id);
    if (result.error) toast.error(result.error);
    else toast.success("Serviço excluído");
  }

  return (
    <div>
      {!showForm && !editing && (
        <Button onClick={() => setShowForm(true)} className="mb-6">
          <Plus className="h-4 w-4" />
          Novo serviço
        </Button>
      )}

      {(showForm || editing) && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h3 className="mb-4 font-semibold">
              {editing ? "Editar serviço" : "Novo serviço"}
            </h3>
            <ServiceForm
              service={editing ?? undefined}
              onSuccess={() => {
                setShowForm(false);
                setEditing(null);
              }}
            />
            <Button
              variant="ghost"
              className="mt-2 w-full"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
            >
              Cancelar
            </Button>
          </CardContent>
        </Card>
      )}

      {services.length === 0 && !showForm ? (
        <EmptyState
          icon={Scissors}
          title="Nenhum serviço cadastrado"
          description="Adicione os serviços que você oferece para que clientes possam agendar."
          action={
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4" />
              Criar primeiro serviço
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <Card key={service.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{service.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {service.duration_minutes} min
                      {service.price != null &&
                        ` · ${formatCurrency(service.price)}`}
                    </p>
                    {service.description && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                        {service.description}
                      </p>
                    )}
                  </div>
                  {!service.is_active && (
                    <Badge variant="secondary">Inativo</Badge>
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(service);
                      setShowForm(false);
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(service.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
