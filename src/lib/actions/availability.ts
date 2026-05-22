"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "./profile";
import { revalidatePath } from "next/cache";
import { getDefaultAvailability } from "@/lib/scheduling/slots";

export async function getAvailability() {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("availability")
    .select("*")
    .eq("profile_id", profile.id)
    .order("weekday");

  return data ?? [];
}

export async function ensureDefaultAvailability() {
  const profile = await getCurrentProfile();
  if (!profile) return;

  const existing = await getAvailability();
  if (existing.length > 0) return;

  const supabase = await createClient();
  const defaults = getDefaultAvailability().map((a) => ({
    ...a,
    profile_id: profile.id,
  }));

  await supabase.from("availability").insert(defaults);
}

export async function updateAvailability(
  weekday: number,
  data: { start_time: string; end_time: string; is_active: boolean }
) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase.from("availability").upsert(
    {
      profile_id: profile.id,
      weekday,
      start_time: data.start_time,
      end_time: data.end_time,
      is_active: data.is_active,
    },
    { onConflict: "profile_id,weekday" }
  );

  if (error) return { error: error.message };
  revalidatePath("/horarios");
  return { success: true };
}

export async function getBlockedTimes() {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("blocked_times")
    .select("*")
    .eq("profile_id", profile.id)
    .gte("end_at", new Date().toISOString())
    .order("start_at");

  return data ?? [];
}

export async function createBlockedTime(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase.from("blocked_times").insert({
    profile_id: profile.id,
    start_at: formData.get("start_at") as string,
    end_at: formData.get("end_at") as string,
    reason: (formData.get("reason") as string) || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/horarios");
  return { success: true };
}

export async function deleteBlockedTime(id: string) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("blocked_times")
    .delete()
    .eq("id", id)
    .eq("profile_id", profile.id);

  if (error) return { error: error.message };
  revalidatePath("/horarios");
  return { success: true };
}
