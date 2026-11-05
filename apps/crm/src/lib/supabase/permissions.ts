import "server-only";

import type { StaffRole } from "@/lib/supabase/staff";

export type StaffCapability =
  | "view_dashboard"
  | "view_leads"
  | "contact_leads"
  | "assign_leads"
  | "manage_staff"
  | "view_legal_cases"
  | "change_staff_roles";

const ROLE_CAPABILITIES: Record<StaffRole, readonly StaffCapability[]> = {
  admin: [
    "view_dashboard",
    "view_leads",
    "contact_leads",
    "assign_leads",
    "manage_staff",
    "view_legal_cases",
    "change_staff_roles",
  ],
  executive: [
    "view_dashboard",
    "view_leads",
    "contact_leads",
    "view_legal_cases",
  ],
  advocate: ["view_dashboard", "view_legal_cases"],
};

export function hasCapability(
  role: StaffRole,
  capability: StaffCapability,
): boolean {
  return ROLE_CAPABILITIES[role].includes(capability);
}

export function requireCapability(
  role: StaffRole,
  capability: StaffCapability,
): void {
  if (!hasCapability(role, capability)) {
    throw new Error("FORBIDDEN");
  }
}