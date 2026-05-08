import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { CheckCircle2, Info, X } from "lucide-react";
import { Button } from "@/components/atoms/Button/Button";
import { ProjectCard } from "@/components/molecules/ProjectCard/ProjectCard";
import { SearchBar } from "@/components/molecules/SearchBar/SearchBar";
import { useProjectsStore } from "@/stores/projects";
import type { Project } from "@/stores/projects";
import { RenameProjectModal } from "./RenameProjectModal";
import { DeleteConfirmationModal } from "./DeleteConfirmationModal";

const GRID_CLASSES = [
  "grid gap-[var(--space-6)]",
  "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
].join(" ");

export const Dashboard = memo(function Dashboard() {
  const navigate = useNavigate();
  const projectsMap = useProjectsStore((s) => s.projects);
  const projects = useMemo(
    () =>
      Object.values(projectsMap)
        .filter((p) => !p.deletedAt)
        .sort((a, b) => {
          // Pinned projects float to the top; within each group, sort by
          // most-recently modified. Store key is still `bookmarked` for
          // persistence-compat — the UI calls it "Pin".
          if (a.bookmarked !== b.bookmarked) return a.bookmarked ? -1 : 1;
          return b.lastModified.localeCompare(a.lastModified);
        }),
    [projectsMap]
  );
  const renameProject = useProjectsStore((s) => s.renameProject);
  const toggleBookmark = useProjectsStore((s) => s.toggleBookmark);
  const softDelete = useProjectsStore((s) => s.softDelete);

  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [pinToast, setPinToast] = useState<"added" | "removed" | null>(null);
  const [searchValue, setSearchValue] = useState("");

  const filtered = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(q));
  }, [projects, searchValue]);

  const handleToggleBookmark = useCallback(
    (id: string) => {
      const project = projectsMap[id];
      const willPin = project ? !project.bookmarked : false;
      toggleBookmark(id);
      setPinToast(willPin ? "added" : "removed");
    },
    [projectsMap, toggleBookmark]
  );

  const handleOpen = useCallback(
    (id: string) => navigate({ to: "/projects/$id", params: { id } }),
    [navigate]
  );

  const handleCreate = useCallback(
    () => navigate({ to: "/new/context" }),
    [navigate]
  );

  const isEmpty = projects.length === 0;

  return (
    <>
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-[var(--space-10)] pt-[var(--space-12)]">
        <header className="flex flex-col items-center gap-[var(--space-6)] text-center">
          <h1 className="font-display text-[2.75rem] leading-[1.1] text-[var(--site-fg)] md:text-[3.25rem]">
            <span className="font-normal">Hey There,</span>{" "}
            <span className="font-medium">Designer</span>
          </h1>
          {isEmpty ? null : (
            <div className="w-full max-w-[560px]">
              <SearchBar
                placeholder="Search projects, nodes, flows…"
                value={searchValue}
                onValueChange={setSearchValue}
                label="Search projects"
                labelHidden
              />
            </div>
          )}
        </header>

        {isEmpty ? (
          <div className="flex items-center justify-center">
            <article
              className={[
                "flex w-full max-w-[640px] flex-col items-center justify-center gap-[var(--space-4)]",
                "rounded-[var(--radius-xl)] border border-[var(--site-border)] bg-[var(--site-surface)]",
                "px-[var(--space-8)] py-[var(--space-10)] text-center shadow-[var(--gn-shadow-2)]",
              ].join(" ")}
            >
              <p className="text-[var(--text-lg)] font-medium text-[var(--site-fg)]">
                Let’s start simulating your project
              </p>
              <Button
                variant="primary"
                leftIcon={<Plus size={16} aria-hidden="true" />}
                onClick={handleCreate}
              >
                Create project
              </Button>
            </article>
          </div>
        ) : (
          <div className={GRID_CLASSES}>
            {filtered.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onOpen={handleOpen}
                onToggleBookmark={handleToggleBookmark}
                actions={[
                  {
                    id: "rename",
                    label: "Rename",
                    icon: <Pencil size={14} strokeWidth={1.75} aria-hidden="true" />,
                    onSelect: () => setRenameTarget(p),
                  },
                  {
                    id: "pin",
                    label: p.bookmarked ? "Unpin" : "Pin",
                    icon: p.bookmarked
                      ? <PinOff size={14} strokeWidth={1.75} aria-hidden="true" />
                      : <Pin size={14} strokeWidth={1.75} aria-hidden="true" />,
                    onSelect: () => handleToggleBookmark(p.id),
                  },
                  {
                    id: "delete",
                    label: "Delete",
                    icon: <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />,
                    destructive: true,
                    onSelect: () => setDeleteTarget(p),
                  },
                ]}
              />
            ))}
            <CreateProjectTile onClick={handleCreate} />
          </div>
        )}
      </section>

      <RenameProjectModal
        isOpen={renameTarget !== null}
        initialName={renameTarget?.name ?? ""}
        onClose={() => setRenameTarget(null)}
        onSubmit={(name) => {
          if (renameTarget) renameProject(renameTarget.id, name);
          setRenameTarget(null);
        }}
      />
      <DeleteConfirmationModal
        isOpen={deleteTarget !== null}
        projectName={deleteTarget?.name ?? ""}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) softDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
      {pinToast ? (
        <PinToast variant={pinToast} onDismiss={() => setPinToast(null)} />
      ) : null}
    </>
  );
});

/* ─── Create-project tile ──────────────────────────────────────────────────
 * Dashed-border CTA that lives as the trailing tile inside the project grid
 * (Feedback Phase 2). Mirrors the visual weight of a ProjectCard so the row
 * stays balanced. */
const CreateProjectTile = memo(function CreateProjectTile({
  onClick,
}: {
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Create project"
      className={[
        "flex min-h-[260px] w-full flex-col items-center justify-center gap-[var(--space-2)]",
        "rounded-[var(--radius-card)] border-2 border-dashed",
        "border-[color-mix(in_oklab,var(--color-action-primary)_55%,transparent)]",
        "bg-[color-mix(in_oklab,var(--color-action-primary)_6%,var(--site-surface))]",
        "text-[var(--site-fg)] transition-colors",
        "hover:bg-[color-mix(in_oklab,var(--color-action-primary)_12%,var(--site-surface))]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
      ].join(" ")}
    >
      <Plus size={28} strokeWidth={2} aria-hidden="true" />
      <span className="text-[var(--text-base)] font-medium">Create Project</span>
    </button>
  );
});

/* ─── Pin toast ────────────────────────────────────────────────────────────
 * Two variants:
 *   • "added"   → green-success tone (project pinned to top of dashboard)
 *   • "removed" → neutral/info tone (no error styling — Raksha-direction)
 * Auto-dismisses after 3s. */
const PinToast = memo(function PinToast({
  variant,
  onDismiss,
}: {
  variant: "added" | "removed";
  onDismiss: () => void;
}) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, 3000);
    return () => window.clearTimeout(id);
  }, [onDismiss]);
  const isAdded = variant === "added";
  // Use site-fg-muted for the removed-tone accent so the toast reads as a
  // neutral notice (not a destructive/error state).
  const accent = isAdded ? "var(--node-color-success)" : "var(--site-fg-muted)";
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "fixed bottom-[var(--space-6)] end-[var(--space-6)] z-50",
        "flex w-[min(380px,calc(100vw-var(--space-8)))] items-center gap-[var(--space-3)]",
        "rounded-[var(--radius-xl)]",
        "px-[var(--space-3)] py-[var(--space-3)] shadow-[var(--gn-shadow-floating)]",
      ].join(" ")}
      style={{
        borderInlineStart: `1px solid color-mix(in oklab, ${accent} 45%, transparent)`,
        borderInlineEnd: `1px solid color-mix(in oklab, ${accent} 45%, transparent)`,
        borderBlockStart: `1px solid color-mix(in oklab, ${accent} 45%, transparent)`,
        borderBlockEnd: `1px solid color-mix(in oklab, ${accent} 45%, transparent)`,
        backgroundColor: `color-mix(in oklab, ${accent} 10%, var(--site-surface))`,
      }}
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-pill)] text-white"
        style={{ backgroundColor: accent }}
      >
        {isAdded ? (
          <CheckCircle2 size={18} strokeWidth={2.25} />
        ) : (
          <Info size={18} strokeWidth={2.25} />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium text-[var(--site-fg)]">
          {isAdded ? "Pinned to top" : "Removed from pinned"}
        </span>
        <span className="text-xs text-[var(--site-fg-muted)]">
          {isAdded
            ? "This project will stay at the top of your dashboard."
            : "This project is no longer pinned to the top."}
        </span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-[var(--radius-md)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
      >
        <X size={14} strokeWidth={1.75} />
      </button>
    </div>
  );
});
