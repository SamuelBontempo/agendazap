"use client";

import { useState } from "react";
import { toast } from "sonner";
import { updateProfile } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import type { Profile } from "@/types/database";

export function SettingsForm({ profile }: { profile: Profile }) {
  const [loading, setLoading] = useState(false);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const result = await updateProfile(new FormData(e.currentTarget));
    setLoading(false);
    if (result.error) toast.error(result.error);
    else toast.success("Configurações salvas!");
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="max-w-lg space-y-5">
          <div className="space-y-2">
            <Label htmlFor="business_name">Nome do negócio</Label>
            <Input
              id="business_name"
              name="business_name"
              defaultValue={profile.business_name}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="professional_name">Seu nome</Label>
            <Input
              id="professional_name"
              name="professional_name"
              defaultValue={profile.professional_name ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug">Link personalizado</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {appUrl}/
              </span>
              <Input
                id="slug"
                name="slug"
                defaultValue={profile.slug}
                pattern="[a-z0-9-]+"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              placeholder="(11) 99999-9999"
              defaultValue={profile.whatsapp ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slot_interval_minutes">
              Intervalo entre horários (min)
            </Label>
            <Input
              id="slot_interval_minutes"
              name="slot_interval_minutes"
              type="number"
              min={15}
              step={15}
              defaultValue={profile.slot_interval_minutes}
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Salvando..." : "Salvar alterações"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
