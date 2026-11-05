
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type StaffOption = {
  user_id: string;
  display_name: string;
  role: "admin" | "executive" | "advocate";
};

const STATUSES = [
  "new",
  "assigned",
  "contacted",
  "qualified",
  "closed",
] as const;

export default function LeadManagement({
  leadId,
  currentAssignee,
  currentStatus,
  staff,
  canAssign,
  canChangeStatus,
}: {
  leadId: string;
  currentAssignee: string | null;
  currentStatus: string;
  staff: StaffOption[];
  canAssign: boolean;
  canChangeStatus: boolean;
}) {
  const router = useRouter();
  const [assignee, setAssignee] = useState(currentAssignee ?? "");
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function runAction(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    setErrorMessage("");

    try {
      await action();
      setMessage("Changes saved.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save changes.",
      );
    } finally {
      setBusy(false);
    }
  }

  function handleAssign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!assignee) {
      setErrorMessage("Select an active staff member.");
      return;
    }

    void runAction(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.rpc("assign_lead", {
        p_lead_id: leadId,
        p_assignee_user_id: assignee,
      });

      if (error) throw new Error(error.message);
    });
  }

  function handleStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void runAction(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.rpc("update_lead_status", {
        p_lead_id: leadId,
        p_new_status: status,
        p_note: note.trim() || null,
      });

      if (error) throw new Error(error.message);
      setNote("");
    });
  }

  return (
    <section className="crm-panel crm-management-panel">
      <h2>Lead management</h2>

      {canAssign && (
        <form onSubmit={handleAssign} className="crm-management-form">
          <label className="crm-field">
            <span>Assign to active staff</span>
            <select
              value={assignee}
              onChange={(event) => setAssignee(event.target.value)}
              required
            >
              <option value="">Select staff member</option>
              {staff.map((member) => (
                <option key={member.user_id} value={member.user_id}>
                  {member.display_name} · {member.role}
                </option>
              ))}
            </select>
          </label>
          <button className="crm-primary-button" disabled={busy}>
            {busy ? "Saving…" : "Assign lead"}
          </button>
        </form>
      )}

      {canChangeStatus && (
        <form onSubmit={handleStatus} className="crm-management-form">
          <label className="crm-field">
            <span>Lead status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </label>

          <label className="crm-field">
            <span>Reason or internal note (optional)</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={5000}
            />
          </label>

          <button className="crm-primary-button" disabled={busy}>
            {busy ? "Saving…" : "Update status"}
          </button>
        </form>
      )}

      {message && <p className="crm-success" role="status">{message}</p>}
      {errorMessage && (
        <p className="crm-form-error" role="alert">{errorMessage}</p>
      )}
    </section>
  );
}
