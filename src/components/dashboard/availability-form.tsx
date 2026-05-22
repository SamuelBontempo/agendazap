"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  updateAvailability,
  createBlockedTime,
  deleteBlockedTime,
} from "@/lib/actions/availability";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WEEKDAYS, type Availability, type BlockedTime } from "@/types/database";
import { timeToInputValue } from "@/lib/scheduling/slots";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Trash2 } from "lucide-react";

interface AvailabilityFormProps {
  availability: Availability[];
  blockedTimes: BlockedTime[];
}

export function AvailabilityForm({
  availability,
  blockedTimes,
}: AvailabilityFormProps) {
  const [loading, setLoading] = useState<number | null>(null);

  const getDay = (weekday: number) =>
    availability.find((a) => a.weekday === weekday);

  async function handleDayChange(
    weekday: number,
    field: "start_time" | "end_time" | "is_active",
    value: string | boolean
  ) {
    setLoading(weekday);
    const day = getDay(weekday);
    const result = await updateAvailability(weekday, {
      start_time:
        field === "start_time"
          ? (value as string)
          : day?.start_time ?? "09:00",
      end_time:
        field === "end_time" ? (value as string) : day?.end_time ?? "18:00",
      is_active:
        field === "is_active" ? (value as boolean) : (day?.is_active ?? true),
    });
    setLoading(null);
    if (result?.error) toast.error(result.error);
    else toast.success("Horário atualizado");
  }

  async function handleBlockSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const result = await createBlockedTime(formData);
    if (result.error) toast.error(result.error);
    else {
      toast.success("Horário bloqueado");
      (e.target as HTMLFormElement).reset();
    }
  }

  async function handleDeleteBlock(id: string) {
    const result = await deleteBlockedTime(id);
    if (result.error) toast.error(result.error);
    else toast.success("Bloqueio removido");
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Expediente semanal</h2>
        {WEEKDAYS.map((day) => {
          const config = getDay(day.value);
          const isActive = config?.is_active ?? false;
          return (
            <Card key={day.value}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="flex w-28 items-center gap-3">
                  <Switch
                    checked={isActive}
                    disabled={loading === day.value}
                    onCheckedChange={(checked) =>
                      handleDayChange(day.value, "is_active", checked)
                    }
                  />
                  <span className="font-medium">{day.label}</span>
                </div>
                {isActive && (
                  <div className="flex flex-1 flex-wrap items-center gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Início</Label>
                      <Input
                        type="time"
                        defaultValue={timeToInputValue(
                          config?.start_time ?? "09:00"
                        )}
                        disabled={loading === day.value}
                        onChange={(e) =>
                          handleDayChange(day.value, "start_time", e.target.value)
                        }
                        className="w-32"
                      />
                    </div>
                    <span className="text-muted-foreground">até</span>
                    <div className="space-y-1">
                      <Label className="text-xs">Fim</Label>
                      <Input
                        type="time"
                        defaultValue={timeToInputValue(
                          config?.end_time ?? "18:00"
                        )}
                        disabled={loading === day.value}
                        onChange={(e) =>
                          handleDayChange(day.value, "end_time", e.target.value)
                        }
                        className="w-32"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Bloquear horários</h2>
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleBlockSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="start_at">Início</Label>
                <Input
                  id="start_at"
                  name="start_at"
                  type="datetime-local"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_at">Fim</Label>
                <Input id="end_at" name="end_at" type="datetime-local" required />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="reason">Motivo (opcional)</Label>
                <Input id="reason" name="reason" placeholder="Ex: Folga, feriado" />
              </div>
              <Button type="submit" className="sm:col-span-2">
                Bloquear horário
              </Button>
            </form>
          </CardContent>
        </Card>

        {blockedTimes.length > 0 && (
          <ul className="space-y-2">
            {blockedTimes.map((bt) => (
              <li
                key={bt.id}
                className="flex items-center justify-between rounded-xl border p-3"
              >
                <div>
                  <p className="font-medium">
                    {format(new Date(bt.start_at), "dd/MM/yyyy HH:mm", {
                      locale: ptBR,
                    })}{" "}
                    —{" "}
                    {format(new Date(bt.end_at), "HH:mm", { locale: ptBR })}
                  </p>
                  {bt.reason && (
                    <p className="text-sm text-muted-foreground">{bt.reason}</p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteBlock(bt.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
