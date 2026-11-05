
import Link from "next/link";
import { requireStaff } from "@/lib/supabase/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const STATUSES = [
  "new",
  "assigned",
  "contacted",
  "qualified",
  "closed",
] as const;

type LeadStatus = (typeof STATUSES)[number];

type Lead = {
  id: string;
  full_name: string;
  mobile: string;
  email: string;
  preferred_language: string;
  channel: string;
  priority_choice: "priority_50" | "free";
  priority_payment_status: string;
  status: LeadStatus;
  call_due_at: string | null;
  assigned_to: string | null;
  submitted_at: string;
  created_at: string;
};

function isLeadStatus(value: string): value is LeadStatus {
  return STATUSES.some((status) => status === value);
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusStyle(status: LeadStatus) {
  switch (status) {
    case "new":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "assigned":
      return "border-violet-200 bg-violet-50 text-violet-700";
    case "contacted":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "qualified":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "closed":
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

function priorityStyle(lead: Lead) {
  if (lead.priority_choice === "free") {
    return "border-slate-200 bg-slate-50 text-slate-600";
  }

  if (lead.priority_payment_status === "paid") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }

  return "border-orange-200 bg-orange-50 text-orange-800";
}

function PriorityMark({ lead }: { lead: Lead }) {
  const isPaid =
    lead.priority_choice === "priority_50" &&
    lead.priority_payment_status === "paid";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${priorityStyle(lead)}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          lead.priority_choice === "free"
            ? "bg-slate-400"
            : isPaid
              ? "bg-emerald-500"
              : "bg-orange-500"
        }`}
      />
      {lead.priority_choice === "free"
        ? "Free lead"
        : isPaid
          ? "₹50 · Paid"
          : "₹50 · Pending"}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: number;
  detail: string;
  tone: "green" | "orange" | "slate";
}) {
  const tones = {
    green: {
      number: "text-emerald-800",
      dot: "bg-emerald-500",
    },
    orange: {
      number: "text-orange-800",
      dot: "bg-orange-500",
    },
    slate: {
      number: "text-slate-900",
      dot: "bg-slate-400",
    },
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`mt-1 h-2.5 w-2.5 rounded-full ${tones.dot}`} />
      </div>
      <p
        className={`mt-3 text-3xl font-semibold tracking-tight ${tones.number}`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
    </div>
  );
}

function buildLeadsUrl({
  view,
  search,
  status,
  priority,
}: {
  view: "actionable" | "all";
  search: string;
  status: string;
  priority: string;
}) {
  const params = new URLSearchParams();

  if (view === "all") params.set("view", "all");
  if (search) params.set("q", search);
  if (status) params.set("status", status);
  if (priority) params.set("priority", priority);

  const query = params.toString();
  return query ? `/leads?${query}` : "/leads";
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    priority?: string;
    view?: string;
  }>;
}) {
  const { profile } = await requireStaff();
  const params = await searchParams;

  const search = (params.q ?? "").trim().slice(0, 80);
  const status = params.status ?? "";
  const priority = params.priority ?? "";

  const validStatus = isLeadStatus(status) ? status : "";
  const validPriority =
    priority === "priority_50" || priority === "free" ? priority : "";

  const canViewAllLeads =
    profile.role === "admin" || profile.role === "executive";

  const isAllLeadsView =
    canViewAllLeads && params.view === "all";

  const currentView = isAllLeadsView ? "all" : "actionable";

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.rpc(
    isAllLeadsView ? "get_lead_queue_all" : "get_lead_queue",
    {
      p_search: search,
      p_status: validStatus,
      p_priority: validPriority,
    },
  );

  if (error) {
    console.error("Lead queue query failed:", error.code);

    return (
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-bold text-white">
                CD
              </span>
              <span>
                <span className="block text-sm font-bold tracking-tight">
                  Clear DebtWay
                </span>
                <span className="block text-xs text-slate-500">
                  Staff workspace
                </span>
              </span>
            </Link>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {profile.display_name}
            </span>
          </div>
        </header>

        <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
          <div className="rounded-3xl border border-red-200 bg-white p-8 shadow-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-xl text-red-700">
              !
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">
              We couldn’t load the lead queue
            </h1>
            <p className="mt-2 leading-7 text-slate-600">
              The request failed. Check that the queue migration has been
              applied and that your staff permissions are configured correctly.
            </p>
            <Link
              href={buildLeadsUrl({
                view: currentView,
                search,
                status: validStatus,
                priority: validPriority,
              })}
              className="mt-6 inline-flex rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Try again
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const leads = (data ?? []) as Lead[];

  const paidPriorityCount = leads.filter(
    (lead) =>
      lead.priority_choice === "priority_50" &&
      lead.priority_payment_status === "paid",
  ).length;

  const pendingPriorityCount = leads.filter(
    (lead) =>
      lead.priority_choice === "priority_50" &&
      lead.priority_payment_status !== "paid",
  ).length;

  const freeCount = leads.filter(
    (lead) => lead.priority_choice === "free",
  ).length;

  const activeCount = leads.filter(
    (lead) => lead.status !== "closed",
  ).length;

  const hasFilters = Boolean(search || validStatus || validPriority);

  const clearFiltersUrl = buildLeadsUrl({
    view: currentView,
    search: "",
    status: "",
    priority: "",
  });

  const actionableUrl = buildLeadsUrl({
    view: "actionable",
    search,
    status: validStatus,
    priority: validPriority,
  });

  const allLeadsUrl = buildLeadsUrl({
    view: "all",
    search,
    status: validStatus,
    priority: validPriority,
  });

  return (
    <div className="min-h-screen bg-[#f5f7f6] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-sm font-bold tracking-tight text-white shadow-sm">
              CD
            </span>
            <span>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                Clear DebtWay
              </span>
              <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-slate-500">
                CRM WORKSPACE
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
            >
              ← Dashboard
            </Link>
            <span className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
              {profile.display_name.trim().charAt(0).toUpperCase() || "S"}
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-40 truncate text-sm font-semibold text-slate-800">
                {profile.display_name}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {profile.role}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 pb-14 pt-8 sm:px-7 sm:pt-10 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Customer operations
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
              {isAllLeadsView ? "All leads" : "Lead queue"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              {isAllLeadsView
                ? "Review all registrations, including free leads with follow-ups scheduled for a future date."
                : "Review actionable enquiries, prioritize follow-ups, and keep every customer conversation moving."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canViewAllLeads && (
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <Link
                  href={actionableUrl}
                  aria-current={!isAllLeadsView ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    !isAllLeadsView
                      ? "bg-emerald-800 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Actionable
                </Link>
                <Link
                  href={allLeadsUrl}
                  aria-current={isAllLeadsView ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isAllLeadsView
                      ? "bg-emerald-800 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  All leads
                </Link>
              </div>
            )}

            <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-slate-900">
                {leads.length}
              </span>
              {leads.length === 1 ? "lead" : "leads"} in this view
            </span>

            <Link
              href={buildLeadsUrl({
                view: currentView,
                search: "",
                status: "",
                priority: "",
              })}
              className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
            >
              Reset filters
            </Link>
          </div>
        </div>

        <section
          aria-label="Lead queue summary"
          className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <SummaryCard
            label="Priority paid"
            value={paidPriorityCount}
            detail="₹50 registrations with confirmed payment in this view"
            tone="green"
          />
          <SummaryCard
            label="Payment pending"
            value={pendingPriorityCount}
            detail="Priority registrations awaiting payment confirmation"
            tone="orange"
          />
          <SummaryCard
            label="Free registrations"
            value={freeCount}
            detail="Free leads currently visible in this view"
            tone="slate"
          />
          <SummaryCard
            label="Open cases"
            value={activeCount}
            detail="Visible leads not marked as closed"
            tone="green"
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-slate-900">
                  Find a lead
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Search customer details or narrow the results by status and
                  priority.
                </p>
              </div>
              {hasFilters && (
                <span className="mt-2 inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 sm:mt-0">
                  Filters active
                </span>
              )}
            </div>

            <form
              className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(240px,1.6fr)_minmax(150px,0.8fr)_minmax(150px,0.8fr)_auto_auto]"
              action="/leads"
              method="get"
            >
              {isAllLeadsView && (
                <input type="hidden" name="view" value="all" />
              )}

              <div>
                <label
                  htmlFor="q"
                  className="mb-1.5 block text-xs font-semibold text-slate-600"
                >
                  Search
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <circle
                        cx="10.8"
                        cy="10.8"
                        r="6.8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="m16 16 4.2 4.2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <input
                    id="q"
                    name="q"
                    type="search"
                    defaultValue={search}
                    maxLength={80}
                    placeholder="Name, mobile or email"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="mb-1.5 block text-xs font-semibold text-slate-600"
                >
                  Lead status
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={validStatus}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                >
                  <option value="">All statuses</option>
                  {STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {formatLabel(item)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="priority"
                  className="mb-1.5 block text-xs font-semibold text-slate-600"
                >
                  Registration type
                </label>
                <select
                  id="priority"
                  name="priority"
                  defaultValue={validPriority}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none transition hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10"
                >
                  <option value="">All priorities</option>
                  <option value="priority_50">₹50 priority</option>
                  <option value="free">Free registration</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 xl:w-auto"
                >
                  Apply filters
                </button>
              </div>

              <div className="flex items-end">
                <Link
                  href={clearFiltersUrl}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 xl:w-auto"
                >
                  Clear
                </Link>
              </div>
            </form>
          </div>

          <div className="flex flex-col justify-between gap-2 bg-slate-50/80 px-5 py-3.5 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {leads.length}
              </span>{" "}
              results · Maximum 200 per page
            </p>
            <p className="text-xs text-slate-500">
              {isAllLeadsView
                ? "All registrations · Sorted by priority and follow-up date"
                : "Actionable registrations · Sorted by queue priority"}
            </p>
          </div>

          {leads.length === 0 ? (
            <div className="px-5 py-16 text-center sm:px-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <circle
                    cx="10.8"
                    cy="10.8"
                    r="6.8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="m16 16 4.2 4.2"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 10.8h5.6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">
                {hasFilters
                  ? "No matching leads"
                  : isAllLeadsView
                    ? "No registrations found"
                    : "Your queue is clear"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {hasFilters
                  ? "No leads match these filters. Try another search term or clear the filters."
                  : isAllLeadsView
                    ? "There are no registrations available for your account."
                    : "There are no actionable leads available to your account right now. Free registrations appear in this queue when their scheduled follow-up is due."}
              </p>
              {hasFilters && (
                <Link
                  href={clearFiltersUrl}
                  className="mt-5 inline-flex rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                  Clear all filters
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leads.map((lead, index) => (
                <article
                  key={lead.id}
                  className="group grid gap-4 px-5 py-5 transition hover:bg-emerald-50/30 sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(200px,0.8fr)_minmax(180px,0.7fr)_auto] lg:items-center lg:gap-6"
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-sm font-bold text-emerald-800">
                      {lead.full_name.trim().charAt(0).toUpperCase() || "L"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-slate-900">
                          {lead.full_name}
                        </h3>
                        <span className="text-[11px] font-medium text-slate-400">
                          #{index + 1}
                        </span>
                      </div>
                      <p className="mt-1.5 break-words text-sm font-medium text-slate-700">
                        {lead.mobile}
                      </p>
                      <p className="mt-0.5 break-all text-xs text-slate-500">
                        {lead.email}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold uppercase text-slate-600">
                          {lead.preferred_language || "—"}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-1">
                          {formatLabel(lead.channel || "unknown")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2">
                    <PriorityMark lead={lead} />
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(lead.status)}`}
                    >
                      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                      {formatLabel(lead.status)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 lg:block lg:space-y-3 lg:bg-transparent lg:p-0">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Call due
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-5 text-slate-700">
                        {formatDate(lead.call_due_at)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Submitted
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {formatDate(lead.submitted_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:justify-end lg:border-0 lg:pt-0">
                    <span className="text-xs text-slate-400 lg:hidden">
                      View customer record
                    </span>
                    <Link
                      href={`/leads/${lead.id}`}
                      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 shadow-sm transition hover:border-emerald-700 hover:bg-emerald-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
                    >
                      Open lead
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 10h11M10 5l5 5-5 5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {leads.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
              <p className="text-xs leading-5 text-slate-500">
                Customer information is restricted to your staff role. Queue
                visibility and follow-up timing are enforced by server-side
                permissions.
              </p>
            </div>
          )}
        </section>

        <footer className="mt-6 flex flex-col gap-2 px-1 text-xs leading-5 text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Clear DebtWay · Internal operations workspace</span>
          <span>All displayed times use India Standard Time (IST).</span>
        </footer>
      </main>
    </div>
  );
}
