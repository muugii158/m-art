import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/content";

export type AdminUser = {
  id: string;
  email: string | null;
  fullName: string | null;
};

/**
 * Every admin page calls this first.
 *
 * It is a convenience, not the security boundary — the real protection
 * is row level security in the database, which refuses admin-only reads
 * and writes no matter what the browser asks for. This just decides
 * whether to show the page or the sign-in screen.
 */
export async function requireAdmin(): Promise<AdminUser> {
  if (!hasSupabase) redirect("/admin/setup");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/admin/denied");

  return {
    id: user.id,
    email: user.email ?? null,
    fullName: profile?.full_name ?? null,
  };
}
