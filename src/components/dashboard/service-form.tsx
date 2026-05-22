"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createService, updateService } from "@/lib/actions/services";
import type { Service } from "@/types/database";

interface ServiceFormProps {
  service?: Service;
  onSuccess?: () => void;
}

export function ServiceForm({ service, onSuccess }: ServiceFormProps) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const result = service
      ? await updateService(service.id, formData)
      : await createService(formData);

    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(service ? "Serviço atualizado!" : "Serviço criado!");
    onSuccess?.();
    if (!service) (e.target as HTMLFormElement).reset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nome do serviço</Label>
        <Input
          id="name"
          name="name"
          placeholder="Ex: Corte masculino"
          defaultValue={service?.name}
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="duration_minutes">Duração (minutos)</Label>
          <Input
            id="duration_minutes"
            name="duration_minutes"
            type="number"
            min={15}
            step={15}
            defaultValue={service?.duration_minutes ?? 30}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">Preço (opcional)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            min={0}
            step={0.01}
            placeholder="0,00"
            defaultValue={service?.price ?? ""}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Descrição (opcional)</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Breve descrição do serviço"
          defaultValue={service?.description ?? ""}
        />
      </div>
      {service && (
        <input type="hidden" name="is_active" value={String(service.is_active)} />
      )}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Salvando..." : service ? "Atualizar" : "Adicionar serviço"}
      </Button>
    </form>
  );
}
