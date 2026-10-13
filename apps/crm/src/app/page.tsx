import { BRAND_NAME } from "@cleardebt/shared";

const workstreams = [
  {
    title: "Lead intake",
    description:
      "Capture enquiries and prepare a consistent handoff for the assigned team member.",
  },
  {
    title: "Case workflow",
    description:
      "Organize follow-ups, case progress, and review steps in a controlled workspace.",
  },
  {
    title: "Documents and consent",
    description:
      "Plan for secure document handling, consent records, and auditable case activity.",
  },
];

export default function Home() {
  return (
    <div className="crm-shell">
      <header className="crm-header">
        <span className="crm-brand">{BRAND_NAME} CRM</span>
        <span className="crm-label">Internal workspace foundation</span>
      </header>

      <main className="crm-main">
        <p className="crm-label">Application foundation</p>
        <h1>Casework, organized with care.</h1>
        <p className="crm-intro">
          This is the starting point for the internal ClearDebt workspace.
          Authentication, role permissions, customer records, and case
          operations will be implemented in their approved future batches.
        </p>

        <div className="crm-grid">
          {workstreams.map((workstream) => (
            <section className="crm-card" key={workstream.title}>
              <h2>{workstream.title}</h2>
              <p>{workstream.description}</p>
            </section>
          ))}
        </div>

        <aside className="crm-note">
          Foundation preview only. No customer data is connected, and this
          screen is not an authenticated or access-controlled CRM yet.
        </aside>
      </main>
    </div>
  );
}
