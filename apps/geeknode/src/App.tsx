import { ThemeToggle } from "@/components/atoms/ThemeToggle/ThemeToggle";

export function App() {
  return (
    <main className="dot-canvas min-h-svh text-[var(--site-fg)] flex flex-col p-[var(--spacing-8)]">
      <nav aria-label="Global" className="flex items-center justify-end">
        <ThemeToggle />
      </nav>
      <section className="m-auto max-w-xl text-center space-y-[var(--spacing-6)]">
        <p className="text-body-sm uppercase tracking-widest text-[var(--site-fg-muted)]">
          GeekNode — Phase 2
        </p>
        <h1 className="font-display text-[var(--font-size-56)] leading-tight">
          Tokens, theme, and dot-grid — wired.
        </h1>
        <p className="text-body-md text-[var(--site-fg-muted)]">
          Toggle the theme in the top-right. Background is the shared dot-canvas.
        </p>
      </section>
    </main>
  );
}
