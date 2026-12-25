import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "reader" | "admin";

export interface UserProfile {
  id: string;
  full_name: string;
  username: string;
  role: UserRole;
  avatar_url: string | null;
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, username, role, avatar_url")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return profile as UserProfile;
}

export async function requireUser(): Promise<UserProfile> {
  const profile = await getCurrentProfile();
  if (!profile) {
    redirect("/login");
  }
  return profile;
}

export async function requireAdmin(): Promise<UserProfile> {
  const profile = await requireUser();
  if (profile.role !== "admin") {
    redirect("/dashboard");
  }
  return profile;
}
