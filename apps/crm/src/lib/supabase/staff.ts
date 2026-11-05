
import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  hasCapability,
  type StaffCapability,
} from "@/lib/supabase/permissions";

export type StaffRole = "admin" | "executive" | "advocate";

export interface StaffProfile {
  user_id: string;
  display_name: string;
  role: StaffRole;
  is_active: boolean;
}

export async function requireStaff(): Promise<{
  userId: string;
  profile: StaffProfile;
}> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("staff_profiles")
    .select("user_id, display_name, role, is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    !["admin", "executive", "advocate"].includes(profile.role)
  ) {
    redirect("/login?error=staff_access_required");
  }

  return {
    userId: user.id,
    profile: profile as StaffProfile,
  };
}

export async function requireStaffCapability(
  capability: StaffCapability,
): Promise<{
  userId: string;
  profile: StaffProfile;
}> {
  const staff = await requireStaff();

  if (!hasCapability(staff.profile.role, capability)) {
    throw new Error("FORBIDDEN");
  }

  return staff;
}
