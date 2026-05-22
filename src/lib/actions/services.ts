"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "./profile";
import { revalidatePath } from "next/cache";

export async function getServices() {
  const profile = await getCurrentProfile();
  if (!profile) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select("*")
    .eq("profile_id", profile.id)
    .order("sort_order")
    .order("name");

  return data ?? [];
}

export async function createService(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase.from("services").insert({
    profile_id: profile.id,
    name: formData.get("name") as string,
    duration_minutes: parseInt(formData.get("duration_minutes") as string, 10),
    price: formData.get("price")
      ? parseFloat(formData.get("price") as string)
      : null,
    description: (formData.get("description") as string) || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/servicos");
  return { success: true };
}

export async function updateService(id: string, formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .update({
      name: formData.get("name") as string,
      duration_minutes: parseInt(
        formData.get("duration_minutes") as string,
        10
      ),
      price: formData.get("price")
        ? parseFloat(formData.get("price") as string)
        : null,
      description: (formData.get("description") as string) || null,
      is_active: formData.get("is_active") === "true",
    })
    .eq("id", id)
    .eq("profile_id", profile.id);

  if (error) return { error: error.message };
  revalidatePath("/servicos");
  return { success: true };
}

export async function deleteService(id: string) {
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Não autenticado" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", id)
    .eq("profile_id", profile.id);

  if (error) return { error: error.message };
  revalidatePath("/servicos");
  return { success: true };
}
