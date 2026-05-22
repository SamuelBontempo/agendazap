"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Scissors,
  User,
} from "lucide-react";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { createPublicBooking, getPublicSlots } from "@/lib/actions/appointments";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Profile, Service } from "@/types/database";

const STEPS = ["Serviço", "Data", "Horário", "Dados", "Confirmar"];

interface BookingWizardProps {
  profile: Profile;
  services: Service[];
}

export function BookingWizard({ profile, services }: BookingWizardProps) {
  const [step, setStep] = useState(0);
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<string>("");
  const [slot, setSlot] = useState<string>("");
  const [slots, setSlots] = useState<{ value: string; label: string }[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i);
    return {
      value: format(d, "yyyy-MM-dd"),
      label: format(d, "EEE, d MMM", { locale: ptBR }),
      disabled: isBefore(d, startOfDay(new Date())),
    };
  }).filter((d) => !d.disabled);

  useEffect(() => {
    if (!service || !date) return;
    setLoadingSlots(true);
    setSlot("");
    getPublicSlots({
      slug: profile.slug,
      serviceId: service.id,
      date,
    }).then((result) => {
      setSlots(result);
      setLoadingSlots(false);
    });
  }, [service, date, profile.slug]);

  async function handleConfirm() {
    if (!service || !slot || !name || !phone) return;
    setSubmitting(true);
    const result = await createPublicBooking({
      slug: profile.slug,
      serviceId: service.id,
      startAt: slot,
      customerName: name,
      customerPhone: phone,
    });
    setSubmitting(false);
    if (result.error) {
      toast.error(result.error);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center py-12 text-center animate-fade-in">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <Check className="h-10 w-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold">Agendamento confirmado!</h2>
        <p className="mt-2 max-w-sm text-muted-foreground">
          Seu horário em <strong>{profile.business_name}</strong> foi reservado
          com sucesso.
        </p>
        {profile.whatsapp && (
          <Button className="mt-8" asChild>
            <a
              href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Falar no WhatsApp
            </a>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex justify-center gap-1">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={cn(
              "h-1 flex-1 max-w-12 rounded-full transition-colors",
              i <= step ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Escolha o serviço</h2>
          {services.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setService(s);
                setStep(1);
              }}
              className={cn(
                "flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all hover:border-primary hover:shadow-md",
                service?.id === s.id && "border-primary bg-primary/5"
              )}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Scissors className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{s.name}</p>
                <p className="text-sm text-muted-foreground">
                  {s.duration_minutes} min
                  {s.price != null && ` · ${formatCurrency(s.price)}`}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </button>
          ))}
        </div>
      )}

      {step === 1 && service && (
        <div className="space-y-4">
          <button
            onClick={() => setStep(0)}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          <h2 className="text-lg font-semibold">Escolha a data</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {dates.map((d) => (
              <button
                key={d.value}
                onClick={() => {
                  setDate(d.value);
                  setStep(2);
                }}
                className="rounded-xl border p-3 text-sm font-medium capitalize transition-all hover:border-primary hover:bg-primary/5"
              >
                <Calendar className="mx-auto mb-1 h-4 w-4 text-primary" />
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && service && date && (
        <div className="space-y-4">
          <button
            onClick={() => setStep(1)}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          <h2 className="text-lg font-semibold">Escolha o horário</h2>
          {loadingSlots ? (
            <p className="py-8 text-center text-muted-foreground">
              Carregando horários...
            </p>
          ) : slots.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              Nenhum horário disponível nesta data. Escolha outra.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((s) => (
                <button
                  key={s.value}
                  onClick={() => {
                    setSlot(s.value);
                    setStep(3);
                  }}
                  className={cn(
                    "rounded-xl border py-3 text-sm font-medium transition-all hover:border-primary hover:bg-primary/5",
                    slot === s.value && "border-primary bg-primary/5"
                  )}
                >
                  <Clock className="mx-auto mb-1 h-4 w-4 text-primary" />
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <button
            onClick={() => setStep(2)}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          <h2 className="text-lg font-semibold">Seus dados</h2>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">WhatsApp / Telefone</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                required
              />
            </div>
          </div>
          <Button
            className="w-full"
            disabled={!name || !phone}
            onClick={() => setStep(4)}
          >
            Continuar
          </Button>
        </div>
      )}

      {step === 4 && service && slot && (
        <div className="space-y-4">
          <button
            onClick={() => setStep(3)}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          <h2 className="text-lg font-semibold">Confirmar agendamento</h2>
          <div className="rounded-2xl border bg-muted/30 p-5 space-y-3">
            <div className="flex items-center gap-3">
              <Scissors className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Serviço</p>
                <p className="font-medium">{service.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Data e hora</p>
                <p className="font-medium capitalize">
                  {format(new Date(slot), "EEEE, d 'de' MMMM 'às' HH:mm", {
                    locale: ptBR,
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Cliente</p>
                <p className="font-medium">{name}</p>
                <p className="text-sm text-muted-foreground">{phone}</p>
              </div>
            </div>
          </div>
          <Button
            className="w-full"
            size="lg"
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? "Confirmando..." : "Confirmar agendamento"}
          </Button>
        </div>
      )}
    </div>
  );
}
