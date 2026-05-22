"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/utils";

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return data;
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  if (!profile) return { error: "Perfil não encontrado" };

  const business_name = formData.get("business_name") as string;
  const professional_name = formData.get("professional_name") as string;
  const whatsapp = formData.get("whatsapp") as string;
  const slug = slugify(formData.get("slug") as string);
  const slot_interval_minutes = parseInt(
    formData.get("slot_interval_minutes") as string,
    10
  );

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("slug", slug)
    .neq("id", profile.id)
    .maybeSingle();

  if (existing) {
    return { error: "Este link já está em uso. Escolha outro." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      business_name,
      professional_name: professional_name || null,
      whatsapp: whatsapp || null,
      slug,
      slot_interval_minutes,
    })
    .eq("id", profile.id);

  if (error) return { error: error.message };

  revalidatePath("/configuracoes");
  revalidatePath("/dashboard");
  return { success: true };
}
