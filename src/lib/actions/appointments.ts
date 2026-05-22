"use server";

import { addMinutes } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "./profile";
import { revalidatePath } from "next/cache";
import { normalizePhone } from "@/lib/utils";
import { whatsapp } from "@/lib/whatsapp/client";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export async function getAppointments(filters?: {
  from?: string;
  status?: string;
}) {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const supabase = await createClient();
  let query = supabase
    .from("appointments")
    .select("*, service:services(*)")
    .eq("profile_id", profile.id)
    .order("start_at", { ascending: true });

  if (filters?.from) {
    query = query.gte("start_at", filters.from);
  }
  if (filters?.status) {
    query = query.eq("status", filters.status);
  }

  const { data } = await query;
  return data ?? [];
}

export async function updateAppointmentStatus(
  id: string,
  status: string
) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .eq("profile_id", profile.id);

  if (error) return { error: error.message };
  revalidatePath("/agendamentos");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getDashboardStats() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const [appointmentsRes, customersRes, todayRes, upcomingRes] =
    await Promise.all([
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", profile.id)
        .not("status", "eq", "cancelled"),
      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", profile.id),
      supabase
        .from("appointments")
        .select("*, service:services(name)")
        .eq("profile_id", profile.id)
        .gte("start_at", startOfToday.toISOString())
        .lte("start_at", endOfToday.toISOString())
        .not("status", "eq", "cancelled")
        .order("start_at"),
      supabase
        .from("appointments")
        .select("*, service:services(name)")
        .eq("profile_id", profile.id)
        .gt("start_at", endOfToday.toISOString())
        .not("status", "eq", "cancelled")
        .order("start_at")
        .limit(5),
    ]);

  return {
    totalAppointments: appointmentsRes.count ?? 0,
    totalCustomers: customersRes.count ?? 0,
    todayAppointments: todayRes.data ?? [],
    upcomingAppointments: upcomingRes.data ?? [],
  };
}

export async function createPublicBooking(params: {
  slug: string;
  serviceId: string;
  startAt: string;
  customerName: string;
  customerPhone: string;
}) {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, business_name, whatsapp")
    .eq("slug", params.slug)
    .single();

  if (!profile) return { error: "Profissional não encontrado" };

  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("id", params.serviceId)
    .eq("profile_id", profile.id)
    .eq("is_active", true)
    .single();

  if (!service) return { error: "Serviço não encontrado" };

  const startAt = new Date(params.startAt);
  const endAt = addMinutes(startAt, service.duration_minutes);
  const phone = normalizePhone(params.customerPhone);

  const { data: customer } = await supabase
    .from("customers")
    .upsert(
      {
        profile_id: profile.id,
        name: params.customerName,
        phone,
      },
      { onConflict: "profile_id,phone" }
    )
    .select()
    .single();

  const { data: appointment, error } = await supabase
    .from("appointments")
    .insert({
      profile_id: profile.id,
      service_id: service.id,
      customer_id: customer?.id ?? null,
      customer_name: params.customerName,
      customer_phone: phone,
      start_at: startAt.toISOString(),
      end_at: endAt.toISOString(),
      status: "confirmed",
    })
    .select()
    .single();

  if (error) {
    if (error.message.includes("Conflito")) {
      return { error: "Este horário acabou de ser reservado. Escolha outro." };
    }
    return { error: error.message };
  }

  if (whatsapp.isConfigured) {
    const dateTime = format(startAt, "dd/MM/yyyy 'às' HH:mm", {
      locale: ptBR,
    });
    await whatsapp.sendBookingConfirmation({
      phone,
      businessName: profile.business_name,
      serviceName: service.name,
      dateTime,
      customerName: params.customerName,
    });
  }

  revalidatePath(`/${params.slug}`);
  return { success: true, appointment };
}

export async function getPublicProfile(slug: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!profile) return null;

  const [services, availability] = await Promise.all([
    supabase
      .from("services")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("is_active", true)
      .order("sort_order")
      .order("name"),
    supabase
      .from("availability")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("is_active", true),
  ]);

  return {
    profile,
    services: services.data ?? [],
    availability: availability.data ?? [],
  };
}

export async function getPublicSlots(params: {
  slug: string;
  serviceId: string;
  date: string;
}) {
  const supabase = await createClient();
  const data = await getPublicProfile(params.slug);
  if (!data) return [];

  const service = data.services.find((s) => s.id === params.serviceId);
  if (!service) return [];

  const date = new Date(params.date + "T12:00:00");
  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  const [appointmentsRes, blockedRes] = await Promise.all([
    supabase
      .from("appointments")
      .select("start_at, end_at, status")
      .eq("profile_id", data.profile.id)
      .gte("start_at", dayStart.toISOString())
      .lte("start_at", dayEnd.toISOString()),
    supabase
      .from("blocked_times")
      .select("start_at, end_at")
      .eq("profile_id", data.profile.id)
      .gte("end_at", dayStart.toISOString())
      .lte("start_at", dayEnd.toISOString()),
  ]);

  const { getAvailableSlots, formatSlotLabel } = await import(
    "@/lib/scheduling/slots"
  );

  const slots = getAvailableSlots({
    date,
    serviceDurationMinutes: service.duration_minutes,
    slotIntervalMinutes: data.profile.slot_interval_minutes,
    availability: data.availability,
    appointments: appointmentsRes.data ?? [],
    blockedTimes: blockedRes.data ?? [],
  });

  return slots.map((s) => ({
    value: s.toISOString(),
    label: formatSlotLabel(s),
  }));
}
