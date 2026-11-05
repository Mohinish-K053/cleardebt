
"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage("Unable to sign in with those credentials.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage("Sign-in is temporarily unavailable. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const staffAccessRequired =
    searchParams.get("error") === "staff_access_required";

  return (
    <main className="crm-shell">
      <header className="crm-header">
        <span className="crm-brand">Clear DebtWay CRM</span>
        <span className="crm-label">Staff sign-in</span>
      </header>

      <section className="crm-main">
        <div className="crm-card crm-login-card">
          <p className="crm-label">Internal workspace</p>
          <h1>Sign in to your account</h1>
          <p className="crm-intro">
            Use the staff account provided by your administrator.
          </p>

          {staffAccessRequired && (
            <p className="crm-form-error" role="alert">
              This account does not have active CRM staff access. Contact your
              administrator.
            </p>
          )}

          <form className="crm-login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Work email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            {errorMessage && (
              <p className="crm-form-error" role="alert">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="crm-login-button"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="crm-login-footnote">
            Staff accounts are managed privately. Public registration is not
            available.
          </p>
        </div>
      </section>
    </main>
  );
}
