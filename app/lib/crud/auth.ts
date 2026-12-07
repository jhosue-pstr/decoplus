import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";

export const SESSION_EXPIRED = "Tu sesión expiró. Vuelve a iniciar sesión.";

export async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabase, user };
}

export async function requireUser() {
  const { supabase, user } = await getAuthenticatedClient();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}
