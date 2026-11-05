
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireLeadReader } from "@/lib/supabase/lead-access";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import ActivityForm from "./activity-form";
import LeadManagement from "./lead-management";

export const dynamic = "force-dynamic";

type LeadDetail = {
  id: string;
  full_name: string;
  mobile: string;
  email: string;
  address: string;
  whatsapp_number: string;
  preferred_language: string;
  employment_status: string;
  employment_details: string | null;
  credit_card_debt_amount: number;
  personal_loan_amount: number;
  debt_type: string;
  issue_details: string;
  collection_call_frequency: string;
  concern_severity: string | null;
  collection_call_details: string | null;
  priority_choice: string;
  priority_payment_status: string;
  status: string;
  call_due_at: string | null;
  submitted_at: string;
  channel: string;
};

type Activity = {
  id: string;
  activity_type: string;
  outcome: string | null;
  note: string | null;
  follow_up_at: string | null;
  actor_user_id: string;
  created_at: string;
};

type StaffOption = {
  user_id: string;
  display_name: string;
  role: "admin" | "executive" | "advocate";
};

type AssignmentState = {
  assigned_to: string | null;
  status: string;
};

function display(value: string | null | undefined) {
  return value?.trim() || "Not provided";
}

function money(value: number | null | undefined) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}

function dateTime(value: string | null | undefined) {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { profile } = await requireLeadReader();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: leadData, error: leadError } = await supabase.rpc(
    "get_lead_detail",
    { p_lead_id: id },
  );

  if (leadError || !leadData) {
    if (
      leadError?.code === "42501" ||
      leadError?.code === "P0002"
    ) {
      notFound();
    }

    console.error("Lead detail request failed:", leadError?.code);

    return (
      <main className="crm-main">
        <p role="alert">
          Unable to load this lead. Please try again.
        </p>
        <Link href="/leads">Back to leads</Link>
      </main>
    );
  }

  const lead = leadData as unknown as LeadDetail;

  const {
    data: assignmentData,
    error: assignmentError,
  } = await supabase.rpc("get_lead_assignment_state", {
    p_lead_id: id,
  });

  if (assignmentError || !assignmentData) {
    console.error(
      "Lead assignment state request failed:",
      assignmentError?.code,
    );

    return (
      <main className="crm-main">
        <p role="alert">
          Unable to load assignment information. Please try again.
        </p>
        <Link href="/leads">Back to leads</Link>
      </main>
    );
  }

  const assignmentState =
    assignmentData as unknown as AssignmentState;

  let staffOptions: StaffOption[] = [];

  if (profile.role === "admin") {
    const { data: staffData, error: staffError } =
      await supabase.rpc("get_assignable_staff");

    if (staffError) {
      console.error(
        "Assignable staff request failed:",
        staffError.code,
      );

      return (
        <main className="crm-main">
          <p role="alert">
            Unable to load staff assignment options. Please try again.
          </p>
          <Link href="/leads">Back to leads</Link>
        </main>
      );
    }

    staffOptions = (staffData ?? []) as StaffOption[];
  }

  const {
    data: activityData,
    error: activityError,
  } = await supabase.rpc("get_lead_activities", {
    p_lead_id: id,
  });

  const activities = (activityData ?? []) as Activity[];

  return (
    <div className="crm-shell">
      <header className="crm-header">
        <Link className="crm-brand" href="/">
          Clear DebtWay CRM
        </Link>

        <div className="crm-header-actions">
          <span className="crm-label">
            {profile.display_name} · {profile.role}
          </span>
        </div>
      </header>

      <main className="crm-main">
        <Link href="/leads" className="crm-back-link">
          ← Back to lead queue
        </Link>

        <section className="crm-lead-heading">
          <div>
            <p className="crm-label">Lead details</p>
            <h1>{lead.full_name}</h1>
            <p className="crm-intro">
              Submitted {dateTime(lead.submitted_at)}
            </p>
          </div>

          <div className="crm-lead-badges">
            <span className="crm-status-badge">
              {assignmentState.status}
            </span>

            <span className="crm-status-badge">
              {lead.priority_choice === "priority_50"
                ? `₹50 priority · ${lead.priority_payment_status}`
                : "Free registration"}
            </span>
          </div>
        </section>

        <div className="crm-detail-grid">
          <section className="crm-panel">
            <h2>Contact information</h2>

            <dl className="crm-detail-list">
              <div>
                <dt>Mobile</dt>
                <dd>{display(lead.mobile)}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{display(lead.email)}</dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>{display(lead.whatsapp_number)}</dd>
              </div>
              <div>
                <dt>Language</dt>
                <dd>{display(lead.preferred_language)}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{display(lead.address)}</dd>
              </div>
              <div>
                <dt>Lead channel</dt>
                <dd>{display(lead.channel)}</dd>
              </div>
            </dl>
          </section>

          <section className="crm-panel">
            <h2>Debt and employment</h2>

            <dl className="crm-detail-list">
              <div>
                <dt>Credit card debt</dt>
                <dd>{money(lead.credit_card_debt_amount)}</dd>
              </div>
              <div>
                <dt>Personal loan debt</dt>
                <dd>{money(lead.personal_loan_amount)}</dd>
              </div>
              <div>
                <dt>Debt type</dt>
                <dd>{display(lead.debt_type)}</dd>
              </div>
              <div>
                <dt>Employment</dt>
                <dd>{display(lead.employment_status)}</dd>
              </div>
              <div>
                <dt>Employment details</dt>
                <dd>{display(lead.employment_details)}</dd>
              </div>
            </dl>
          </section>

          <section className="crm-panel">
            <h2>Customer concerns</h2>

            <dl className="crm-detail-list">
              <div>
                <dt>Issue details</dt>
                <dd className="crm-preserve-text">
                  {display(lead.issue_details)}
                </dd>
              </div>
              <div>
                <dt>Collection calls</dt>
                <dd>{display(lead.collection_call_frequency)}</dd>
              </div>
              <div>
                <dt>Concern severity</dt>
                <dd>{display(lead.concern_severity)}</dd>
              </div>
              <div>
                <dt>Collection-call details</dt>
                <dd className="crm-preserve-text">
                  {display(lead.collection_call_details)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="crm-panel">
            <h2>Follow-up</h2>

            <dl className="crm-detail-list">
              <div>
                <dt>Next call due</dt>
                <dd>{dateTime(lead.call_due_at)}</dd>
              </div>
              <div>
                <dt>Registration time</dt>
                <dd>{dateTime(lead.submitted_at)}</dd>
              </div>
            </dl>

            <p className="crm-note">
              Use the activity form below to log calls, add notes,
              or schedule a follow-up.
            </p>
          </section>
        </div>

        <LeadManagement
          leadId={lead.id}
          currentAssignee={assignmentState.assigned_to}
          currentStatus={assignmentState.status}
          staff={staffOptions}
          canAssign={profile.role === "admin"}
          canChangeStatus={
            profile.role === "admin" ||
            profile.role === "executive"
          }
        />

        <ActivityForm leadId={lead.id} />

        <section className="crm-panel crm-activity-panel">
          <h2>Activity history</h2>

          {activityError ? (
            <p role="alert">
              Activity history could not be loaded.
            </p>
          ) : activities.length === 0 ? (
            <p className="crm-empty">
              No activities recorded yet.
            </p>
          ) : (
            <ol className="crm-activity-list">
              {activities.map((activity) => (
                <li key={activity.id}>
                  <div className="crm-activity-topline">
                    <strong>
                      {activity.activity_type.replaceAll("_", " ")}
                    </strong>

                    <time dateTime={activity.created_at}>
                      {dateTime(activity.created_at)}
                    </time>
                  </div>

                  {activity.outcome && (
                    <p>
                      <strong>Outcome:</strong> {activity.outcome}
                    </p>
                  )}

                  {activity.note && (
                    <p className="crm-preserve-text">
                      {activity.note}
                    </p>
                  )}

                  {activity.follow_up_at && (
                    <p>
                      <strong>Follow-up:</strong>{" "}
                      {dateTime(activity.follow_up_at)}
                    </p>
                  )}

                  <p className="crm-muted">
                    Staff reference: {activity.actor_user_id}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>
    </div>
  );
}
