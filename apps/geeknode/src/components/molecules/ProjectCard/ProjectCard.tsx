import { memo, forwardRef, useMemo, useCallback } from "react";
import { MoreHorizontal, Pin } from "lucide-react";
import { DropdownMenu } from "@/components/molecules/DropdownMenu/DropdownMenu";
import { Badge } from "@/components/atoms/Badge/Badge";
import type { ProjectCardProps } from "./ProjectCard.types";

const SCENARIO_LABEL: Record<string, string> = {
  best: "Best case",
  expected: "Expected",
  worst: "Worst case",
  new: "New scenario",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const initials = parts.map((p) => p[0]?.toUpperCase() ?? "").join("");
  return initials || "·";
}

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export const ProjectCard = memo(
  forwardRef<HTMLElement, ProjectCardProps>(function ProjectCard(
    { project, onOpen, onToggleBookmark, actions, className },
    ref
  ) {
    const initials = useMemo(() => getInitials(project.name), [project.name]);
    const lastModified = useMemo(() => formatRelative(project.lastModified), [project.lastModified]);

    const handleOpen = useCallback(() => onOpen?.(project.id), [onOpen, project.id]);
    const handleBookmark = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onToggleBookmark?.(project.id);
      },
      [onToggleBookmark, project.id]
    );

    const menuItems = useMemo(
      () =>
        actions.map((a) => ({
          type: "item" as const,
          id: a.id,
          label: a.label,
          icon: a.icon,
          destructive: a.destructive,
          onClick: a.onSelect,
        })),
      [actions]
    );

    const scenarioLabel = project.scenarioTag ? SCENARIO_LABEL[project.scenarioTag] : null;

    return (
      <article
        ref={ref}
        className={[
          "group flex flex-col rounded-[var(--radius-xl)]",
          "border border-[var(--site-border)] bg-[var(--site-surface)]",
          "shadow-[var(--shadow-sm)] transition-shadow",
          "hover:shadow-[var(--shadow-md)] focus-within:outline-none",
          "focus-within:ring-2 focus-within:ring-[var(--color-action-primary)]",
          className ?? "",
        ]
          .join(" ")
          .trim()}
      >
        {/* Thumbnail — dot-grid + initials placeholder */}
        <div className="relative">
          <button
            type="button"
            onClick={handleOpen}
            aria-label={`Open project ${project.name}`}
            className={[
              "relative block aspect-[16/10] w-full overflow-hidden",
              "rounded-t-[var(--radius-xl)]",
              "bg-[var(--site-bg-muted)]",
              "[background-image:radial-gradient(circle,_color-mix(in_oklab,_var(--site-fg)_20%,_transparent)_1px,_transparent_1px)]",
              "[background-size:16px_16px]",
              "outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
              "ring-offset-0",
            ].join(" ")}
          >
            <span
              aria-hidden="true"
              className={[
                "absolute inset-0 grid place-items-center",
                "font-display italic",
                "text-[var(--text-4xl)] leading-none",
                "text-[color-mix(in_oklab,_var(--site-fg)_70%,_transparent)]",
                "select-none",
              ].join(" ")}
            >
              {initials}
            </span>
          </button>
          {project.bookmarked ? (
            <span
              className="absolute start-[var(--space-2)] top-[var(--space-2)] inline-flex items-center gap-[var(--space-1)] rounded-[var(--radius-pill)] border border-[color-mix(in_oklab,_var(--color-action-primary)_30%,_transparent)] bg-[var(--site-surface)] px-[var(--space-2)] py-[2px] text-[10px] font-medium uppercase tracking-widest text-[var(--color-action-primary)] shadow-[var(--shadow-sm)]"
              aria-label="Pinned by you"
            >
              <Pin size={10} strokeWidth={2} fill="currentColor" aria-hidden="true" />
              Pinned by you
            </span>
          ) : null}
          {/* Bookmark toggle — top-end. Sibling of the thumbnail button so the
              two interactive controls are not nested. */}
          <button
            type="button"
            aria-pressed={project.bookmarked}
            aria-label={project.bookmarked ? "Unpin project" : "Pin project to top"}
            onClick={handleBookmark}
            className={[
              "absolute end-[var(--space-2)] top-[var(--space-2)]",
              "grid h-8 w-8 place-items-center rounded-[var(--radius-full)]",
              "bg-[var(--site-surface)] text-[var(--site-fg-muted)]",
              "shadow-[var(--shadow-sm)] transition-colors",
              "hover:text-[var(--color-action-primary)]",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
            ].join(" ")}
          >
            <Pin
              size={16}
              strokeWidth={1.75}
              fill={project.bookmarked ? "currentColor" : "none"}
              className={project.bookmarked ? "text-[var(--color-action-primary)]" : undefined}
            />
          </button>
        </div>

        {/* Body */}
        <div className="flex items-start justify-between gap-[var(--space-3)] p-[var(--space-4)]">
          <div className="min-w-0 flex-1">
            <h3
              className={[
                "truncate text-[var(--text-base)] font-medium",
                "text-[var(--site-fg)]",
              ].join(" ")}
            >
              {project.name}
            </h3>
            <div className="mt-[var(--space-1)] flex items-center gap-[var(--space-2)]">
              <p className="text-[var(--text-xs)] text-[var(--site-fg-muted)]">
                {lastModified}
              </p>
              {scenarioLabel ? (
                <Badge variant="soft" size="sm" color="info">
                  {scenarioLabel}
                </Badge>
              ) : null}
            </div>
          </div>

          <DropdownMenu
            placement="bottom-end"
            items={menuItems}
            trigger={
              <button
                type="button"
                aria-label={`Project actions for ${project.name}`}
                onClick={(e) => e.stopPropagation()}
                className={[
                  "grid h-8 w-8 place-items-center rounded-[var(--radius-md)]",
                  "text-[var(--site-fg-muted)] hover:bg-[var(--site-bg-muted)]",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
                ].join(" ")}
              >
                <MoreHorizontal size={18} strokeWidth={1.75} />
              </button>
            }
          />
        </div>
      </article>
    );
  })
);
ProjectCard.displayName = "ProjectCard";
