import { forwardRef, memo, useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar";
import type { SidebarProps } from "./Sidebar.types";

/**
 * Sidebar — primary nav rail.
 *   Desktop expanded: 240px column with full labels.
 *   Desktop collapsed: 64px icon-only rail. Toggle persists via Zustand.
 *   Mobile (<md): hidden drawer that slides in when `mobileOpen`,
 *     dismissed via overlay click or Escape.
 * Active state is derived from the current route.
 */
export const Sidebar = memo(
  forwardRef<HTMLElement, SidebarProps>(function Sidebar(
    { items, mobileOpen = false, onMobileClose, className },
    ref
  ) {
    const { location } = useRouterState();
    const pathname = location.pathname;
    const collapsed = useSidebarStore((s) => s.collapsed);
    const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);

    useEffect(() => {
      if (!mobileOpen || !onMobileClose) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onMobileClose();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [mobileOpen, onMobileClose]);

    // Width: 64px collapsed, 240px expanded. Mobile drawer always uses 240px.
    const widthCls = collapsed ? "md:w-[64px]" : "md:w-[240px]";
    const base = `fixed md:sticky top-0 z-40 h-svh w-[240px] shrink-0 border-e border-[var(--site-border)] bg-[var(--site-surface)] p-[var(--space-3)] transition-[width,transform] duration-200 ease-out ${widthCls}`;
    const mobileState = mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0";

    return (
      <>
        {mobileOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onMobileClose}
            className="fixed inset-0 z-30 bg-[color-mix(in_srgb,var(--site-fg)_40%,transparent)] md:hidden"
          />
        ) : null}
        <aside
          ref={ref}
          aria-label="Primary"
          className={`${base} ${mobileState} ${className ?? ""}`.trim()}
        >
          {/* Brand + collapse toggle */}
          <div
            className={[
              "mb-[var(--space-6)] flex items-center px-[var(--space-1)]",
              collapsed ? "md:justify-center" : "justify-between",
            ].join(" ")}
          >
            {!collapsed ? (
              <span className="font-display text-[var(--font-size-24)] leading-none">
                GeekNode
              </span>
            ) : null}
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
              aria-pressed={collapsed}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] md:flex"
            >
              {collapsed ? (
                <PanelLeftOpen size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>

          <nav aria-label="Sections">
            <ul className="flex flex-col gap-[var(--space-1)]">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.to === "/"
                    ? pathname === "/"
                    : pathname === item.to || pathname.startsWith(`${item.to}/`);
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      aria-current={isActive ? "page" : undefined}
                      title={collapsed ? item.label : undefined}
                      className={[
                        "flex items-center gap-[var(--space-3)] rounded-[var(--radius-md)] px-[var(--space-3)] py-[var(--space-2)]",
                        "text-base font-medium! outline-none transition-colors",
                        "focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-1",
                        collapsed ? "md:justify-center md:px-[var(--space-2)]" : "",
                        isActive
                          ? "bg-[color-mix(in_srgb,var(--color-action-primary)_12%,transparent)] text-[var(--color-action-primary)]"
                          : "text-[var(--site-fg-muted)] hover:bg-[var(--site-surface)] hover:text-[var(--color-action-primary)] hover:shadow-[inset_0_0_0_1px_var(--color-action-primary)]",
                      ].join(" ")}
                    >
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                      {!collapsed ? (
                        <>
                          <span className="flex-1">{item.label}</span>
                          {item.badge !== undefined ? (
                            <span className="text-body-xs text-[var(--site-fg-muted)]">
                              {item.badge}
                            </span>
                          ) : null}
                        </>
                      ) : (
                        // Visually hide the label but keep it in the AT tree
                        <span className="sr-only">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
      </>
    );
  })
);
Sidebar.displayName = "Sidebar";
