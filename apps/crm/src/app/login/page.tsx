
import { Suspense } from "react";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="crm-shell">
          <header className="crm-header">
            <span className="crm-brand">Clear DebtWay CRM</span>
            <span className="crm-label">Staff sign-in</span>
          </header>
          <section className="crm-main">
            <div className="crm-card crm-login-card">
              <p>Loading sign-in…</p>
            </div>
          </section>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
