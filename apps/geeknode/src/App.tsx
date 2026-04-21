export function App() {
  return (
    <main className="min-h-svh bg-[var(--site-bg)] text-[var(--site-fg)] flex items-center justify-center p-[var(--spacing-8)]">
      <section className="max-w-xl text-center space-y-[var(--spacing-6)]">
        <p className="text-body-sm uppercase tracking-widest text-[var(--site-fg-muted)]">
          GeekNode — Phase 1
        </p>
        <h1 className="font-display text-[var(--font-size-56)] leading-tight">
          Hello, simulated humans.
        </h1>
        <p className="text-body-md text-[var(--site-fg-muted)]">
          Scaffold is live. Tokens wired. Ready for Phase 2.
        </p>
      </section>
    </main>
  );
}
