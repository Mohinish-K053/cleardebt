
import Link from "next/link";
import { BRAND_NAME } from "@cleardebt/shared";
import { requireStaff } from "@/lib/supabase/staff";
import LogoutButton from "@/components/logout-button";

export const dynamic = "force-dynamic";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "CD";

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default async function Home() {
  const { profile } = await requireStaff();

  const navigation = [
    {
      label: "Overview",
      href: "/",
      icon: "O",
      active: true,
    },
    {
      label: "Lead queue",
      href: "/leads",
      icon: "L",
      active: false,
    },
  ];

  return (
    <div className="crm-dashboard">
      <header className="crm-dashboard-header">
        <Link className="crm-dashboard-brand" href="/">
          <span className="crm-logo-mark" aria-hidden="true">
            CD
          </span>
          <span>
            <span className="crm-dashboard-brand-name">
              {BRAND_NAME}
            </span>
            <span className="crm-dashboard-brand-subtitle">
              Operations workspace
            </span>
          </span>
        </Link>

        <div className="crm-dashboard-user">
          <div className="crm-dashboard-user-info">
            <span className="crm-dashboard-user-name">
              {profile.display_name}
            </span>
            <span className="crm-dashboard-user-role">
              {profile.role}
            </span>
          </div>

          <span className="crm-avatar" aria-label={profile.display_name}>
            {initials(profile.display_name)}
          </span>

          <LogoutButton />
        </div>
      </header>

      <div className="crm-dashboard-layout">
        <aside className="crm-sidebar">
          <div>
            <p className="crm-sidebar-section-title">Workspace</p>

            <nav className="crm-sidebar-nav" aria-label="Main navigation">
              {navigation.map((item) => (
                <Link
                  className={`crm-sidebar-link ${
                    item.active ? "crm-sidebar-link-active" : ""
                  }`}
                  href={item.href}
                  key={item.href}
                  aria-current={item.active ? "page" : undefined}
                >
                  <span className="crm-sidebar-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <p className="crm-sidebar-section-title">Account</p>

            <nav className="crm-sidebar-nav" aria-label="Account navigation">
              <Link className="crm-sidebar-link" href="/leads">
                <span className="crm-sidebar-icon" aria-hidden="true">
                  ?
                </span>
                Customer operations
              </Link>
            </nav>
          </div>

          <div className="crm-sidebar-bottom">
            <strong>Handle every case with care.</strong>
            <p>
              Keep customer communication clear, timely, and properly
              documented.
            </p>
          </div>
        </aside>

        <main className="crm-dashboard-main">
          <div className="crm-dashboard-topline">
            <div>
              <p className="crm-dashboard-eyebrow">
                Customer operations
              </p>
              <h1 className="crm-dashboard-title">
                Welcome back, {profile.display_name.split(" ")[0]}.
              </h1>
              <p className="crm-dashboard-description">
                Your workspace is ready. Review incoming registrations,
                follow up with customers, and keep case activity recorded
                in one place.
              </p>
            </div>

            <span className="crm-dashboard-date">
              Staff access · {profile.role}
            </span>
          </div>

          <section aria-labelledby="workspace-overview">
            <div className="crm-section-heading">
              <div>
                <h2 id="workspace-overview">Workspace overview</h2>
                <p>Quick access to the tools available today.</p>
              </div>
            </div>

            <div className="crm-kpi-grid">
              <article className="crm-kpi-card">
                <div className="crm-kpi-topline">
                  <span className="crm-kpi-label">Lead management</span>
                  <span className="crm-kpi-icon" aria-hidden="true">
                    L
                  </span>
                </div>
                <span className="crm-kpi-value">Lead queue</span>
                <p className="crm-kpi-caption">
                  Review actionable customer registrations.
                </p>
              </article>

              <article className="crm-kpi-card">
                <div className="crm-kpi-topline">
                  <span className="crm-kpi-label">Staff account</span>
                  <span className="crm-kpi-icon" aria-hidden="true">
                    ✓
                  </span>
                </div>
                <span className="crm-kpi-value">Active</span>
                <p className="crm-kpi-caption">
                  Your staff profile has passed the access check.
                </p>
              </article>

              <article className="crm-kpi-card">
                <div className="crm-kpi-topline">
                  <span className="crm-kpi-label">Your role</span>
                  <span className="crm-kpi-icon" aria-hidden="true">
                    R
                  </span>
                </div>
                <span className="crm-kpi-value">
                  {profile.role.charAt(0).toUpperCase() +
                    profile.role.slice(1)}
                </span>
                <p className="crm-kpi-caption">
                  Workspace access follows your assigned staff role.
                </p>
              </article>
            </div>
          </section>

          <div className="crm-dashboard-section crm-dashboard-content-grid">
            <section className="crm-dashboard-panel">
              <h2>Quick actions</h2>
              <p className="crm-dashboard-panel-description">
                Continue directly to an available CRM workflow.
              </p>

              <div className="crm-quick-actions">
                <Link className="crm-quick-action" href="/leads">
                  <span
                    className="crm-quick-action-icon"
                    aria-hidden="true"
                  >
                    L
                  </span>
                  <span className="crm-quick-action-copy">
                    <strong>Open lead queue</strong>
                    <span>
                      Search registrations, review priority, and open
                      customer records.
                    </span>
                  </span>
                  <span
                    className="crm-quick-action-arrow"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>

                <Link className="crm-quick-action" href="/leads">
                  <span
                    className="crm-quick-action-icon"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                  <span className="crm-quick-action-copy">
                    <strong>Review follow-ups</strong>
                    <span>
                      View leads that are currently eligible for action.
                    </span>
                  </span>
                  <span
                    className="crm-quick-action-arrow"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              </div>
            </section>

            <section className="crm-dashboard-panel">
              <h2>Casework workflow</h2>
              <p className="crm-dashboard-panel-description">
                The current operational flow, from enquiry to documented
                follow-up.
              </p>

              <div className="crm-workflow-list">
                <div className="crm-workflow-item">
                  <span className="crm-workflow-number">01</span>
                  <div>
                    <strong>Review the registration</strong>
                    <p>
                      Check the customer&apos;s enquiry and recorded
                      consent.
                    </p>
                  </div>
                </div>

                <div className="crm-workflow-item">
                  <span className="crm-workflow-number">02</span>
                  <div>
                    <strong>Contact and document</strong>
                    <p>
                      Record calls, notes, and scheduled follow-ups on
                      the lead record.
                    </p>
                  </div>
                </div>

                <div className="crm-workflow-item">
                  <span className="crm-workflow-number">03</span>
                  <div>
                    <strong>Update the case status</strong>
                    <p>
                      Keep the lead&apos;s recorded status current as
                      the work progresses.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <footer className="crm-dashboard-footer">
            <span>{BRAND_NAME} · Internal staff workspace</span>
            <span>Customer information must be handled confidentially.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
