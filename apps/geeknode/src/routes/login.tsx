import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { setPassword } from "@/lib/api/auth";

export const Route = createFileRoute("/login")({
  component: LoginRoute,
});

function LoginRoute() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!value) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-gn-password": value,
        },
        body: JSON.stringify({ brief: "ping" }),
      });
      if (res.status === 401) {
        setError("Wrong password.");
        return;
      }
      if (res.status === 503) {
        // Server fail-closed when SITE_PASSWORD env var isn't set.
        setError(
          "The server isn't configured for access yet. Ask the admin to set SITE_PASSWORD on Vercel."
        );
        return;
      }
      if (res.status >= 500) {
        setError(`Server error (${res.status}). Try again in a moment.`);
        return;
      }
      // 2xx / 4xx-other (e.g. 400 bad-request shape) — auth passed; the
      // handler just rejected the dummy payload, which is fine.
      setPassword(value);
      navigate({ to: "/" });
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-[var(--space-6)]">
      <section className="w-full max-w-[360px] space-y-[var(--space-6)]">
        <header className="space-y-[var(--space-2)] text-center">
          <h1 className="text-[var(--text-2xl)] font-semibold">GeekNode</h1>
          <p className="text-[var(--text-sm)] opacity-80">
            Private preview — enter the access password to continue.
          </p>
        </header>
        <form onSubmit={handleSubmit} className="space-y-[var(--space-3)]">
          <label className="block space-y-[var(--space-2)]">
            <span className="block text-[var(--text-sm)]">Password</span>
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={busy}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              className="block w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-default)] px-[var(--space-3)] py-[var(--space-2)] text-[var(--text-base)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
            />
          </label>
          {error ? (
            <p
              id="login-error"
              role="alert"
              className="text-[var(--text-sm)] text-[var(--color-status-error,#dc2626)]"
            >
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy || !value}
            className="block w-full rounded-[var(--radius-md)] bg-[var(--color-action-primary,#111)] px-[var(--space-4)] py-[var(--space-2)] text-[var(--text-base)] text-[var(--color-action-primary-fg,#fff)] disabled:opacity-50"
          >
            {busy ? "Checking…" : "Continue"}
          </button>
        </form>
      </section>
    </main>
  );
}
