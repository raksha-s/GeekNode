import { createRootRoute, Outlet, redirect } from "@tanstack/react-router";
import { hasPassword } from "@/lib/api/auth";

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    if (location.pathname === "/login") return;
    if (!hasPassword()) {
      throw redirect({ to: "/login" });
    }
  },
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="min-h-svh bg-[var(--site-bg)] text-[var(--site-fg)]">
      <Outlet />
    </div>
  );
}
