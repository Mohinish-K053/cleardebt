
import "server-only";

import { requireStaff, type StaffProfile } from "@/lib/supabase/staff";

export type LeadAccess = {
  userId: string;
  profile: StaffProfile;
};

export async function requireLeadReader(): Promise<LeadAccess> {
  const staff = await requireStaff();

  if (
    staff.profile.role !== "admin" &&
    staff.profile.role !== "executive" &&
    staff.profile.role !== "advocate"
  ) {
    throw new Error("FORBIDDEN");
  }

  return staff;
}

export async function requireLeadAssigner(): Promise<LeadAccess> {
  const staff = await requireStaff();

  if (staff.profile.role !== "admin") {
    throw new Error("FORBIDDEN");
  }

  return staff;
}
