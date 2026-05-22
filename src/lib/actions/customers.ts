"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "./profile";

export async function getCustomers() {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("profile_id", profile.id)
    .order("name");

  return data ?? [];
}

export async function getCustomerAppointments(customerId: string) {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("appointments")
    .select("*, service:services(name)")
    .eq("profile_id", profile.id)
    .eq("customer_id", customerId)
    .order("start_at", { ascending: false });

  return data ?? [];
}
