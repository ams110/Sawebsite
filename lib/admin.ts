import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

/** Ensures the current user is a store admin; redirects to login otherwise. */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_store_admin");
  if (!isAdmin) redirect("/admin/login?denied=1");

  return { supabase, user };
}
