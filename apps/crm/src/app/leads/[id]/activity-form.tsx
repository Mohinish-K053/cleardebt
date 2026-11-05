
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type ActivityType = "call" | "note" | "follow_up";

const OUTCOMES = [
  "Connected",
  "No answer",
  "Busy",
  "Call back requested",
  "Not interested",
  "Interested",
  "Wrong number",
] as const;

export default function ActivityForm({ leadId }: { leadId: string }) {
  const router = useRouter();
  const [activityType, setActivityType] = useState<ActivityType>("call");
  const [outcome, setOutcome] = useState("");
  const [note, setNote] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const supabase = createSupabaseBrowserClient();
      const followUpIso = followUpAt
        ? new Date(followUpAt).toISOString()
        : null;

      const { error } = await supabase.rpc("record_lead_activity", {
        p_lead_id: leadId,
        p_activity_type: activityType,
        p_outcome: outcome || null,
        p_note: note.trim() || null,
        p_follow_up_at: activityType === "follow_up" ? followUpIso : null,
      });

      if (error) {
        throw new Error(
          error.code === "42501"
            ? "You don't have permission to record activity for this lead."
            : error.message,
        );
      }

      setMessage("Activity saved.");
      setOutcome("");
      setNote("");
      setFollowUpAt("");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save this activity.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="crm-activity-form" onSubmit={handleSubmit}>
      <h2>Record activity</h2>

      <label className="crm-field">
        <span>Activity type</span>
        <select
          value={activityType}
          onChange={(event) => setActivityType(event.target.value as ActivityType)}
        >
          <option value="call">Call</option>
          <option value="note">Internal note</option>
          <option value="follow_up">Schedule follow-up</option>
        </select>
      </label>

      {activityType === "call" && (
        <label className="crm-field">
          <span>Call outcome</span>
          <select
            value={outcome}
            onChange={(event) => setOutcome(event.target.value)}
          >
            <option value="">Select an outcome</option>
            {OUTCOMES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      )}

      {activityType === "follow_up" && (
        <label className="crm-field">
          <span>Follow-up date and time</span>
          <input
            type="datetime-local"
            value={followUpAt}
            onChange={(event) => setFollowUpAt(event.target.value)}
            required
          />
        </label>
      )}

      <label className="crm-field">
        <span>Internal note</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={4}
          maxLength={5000}
          placeholder="Record the conversation or next action…"
        />
      </label>

      {message && <p className="crm-success" role="status">{message}</p>}
      {errorMessage && <p className="crm-form-error" role="alert">{errorMessage}</p>}

      <button className="crm-primary-button" type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save activity"}
      </button>
    </form>
  );
}
