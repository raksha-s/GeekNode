import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Plus, FolderPlus, Pencil, Bookmark, BookmarkX, Trash2 } from "lucide-react";
import { EmptyState } from "@geeklego/ui";
import { CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/atoms/Button/Button";
import { ProjectCard } from "@/components/molecules/ProjectCard/ProjectCard";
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
        .sort((a, b) => b.lastModified.localeCompare(a.lastModified)),
    [projectsMap]
  );
  const renameProject = useProjectsStore((s) => s.renameProject);
  const toggleBookmark = useProjectsStore((s) => s.toggleBookmark);
  const softDelete = useProjectsStore((s) => s.softDelete);

  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [bookmarkToast, setBookmarkToast] = useState(false);

  const filtered = projects;

  const handleToggleBookmark = useCallback(
    (id: string) => {
      const project = projectsMap[id];
      const willBookmark = project ? !project.bookmarked : false;
      toggleBookmark(id);
      if (willBookmark) setBookmarkToast(true);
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
      <section className="mx-auto flex w-full max-w-[1200px] flex-col gap-[var(--space-8)]">
        <header className="flex flex-col items-center gap-[var(--space-2)] text-center">
          <h1 className="font-display text-[2.75rem] leading-[1.1] text-[var(--site-fg)] md:text-[3rem]">
            Hey there,{" "}
            <em className="font-display italic text-[var(--color-action-primary)]">
              designer
            </em>
          </h1>
        </header>

        {isEmpty ? (
          <div className="flex min-h-[60vh] items-center justify-center text-center">
            <EmptyState
              title="No projects yet"
              description="Start by simulating a flow — upload screens, set context, and see how users move through it."
              icon={<FolderPlus size={32} strokeWidth={1.5} />}
              action={
                <Button variant="primary" leftIcon={<Plus size={16} />} onClick={handleCreate}>
                  Create project
                </Button>
              }
            />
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
                    id: "bookmark",
                    label: p.bookmarked ? "Remove bookmark" : "Bookmark",
                    icon: p.bookmarked
                      ? <BookmarkX size={14} strokeWidth={1.75} aria-hidden="true" />
                      : <Bookmark size={14} strokeWidth={1.75} aria-hidden="true" />,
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
      {bookmarkToast ? (
        <BookmarkToast onDismiss={() => setBookmarkToast(false)} />
      ) : null}
    </>
  );
});

/* ─── Custom bookmark toast (matches Raksha's reference style) ──────────────
 * Soft tinted card with circular icon + dismiss X. Auto-dismisses after 3s.
 * Modeled after the success row in the reference notification stack: thin
 * tinted border, white-on-color icon avatar, two-line copy, trailing close. */
const BookmarkToast = memo(function BookmarkToast({
  onDismiss,
}: {
  onDismiss: () => void;
}) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, 3000);
    return () => window.clearTimeout(id);
  }, [onDismiss]);
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "fixed bottom-[var(--space-6)] end-[var(--space-6)] z-50",
        "flex w-[min(380px,calc(100vw-var(--space-8)))] items-center gap-[var(--space-3)]",
        "rounded-[var(--radius-xl)]",
        "border border-[color-mix(in_oklab,_var(--node-color-success)_45%,_transparent)]",
        "bg-[color-mix(in_oklab,_var(--node-color-success)_10%,_var(--site-surface))]",
        "px-[var(--space-3)] py-[var(--space-3)] shadow-[var(--gn-shadow-floating)]",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-pill)] bg-[var(--node-color-success)] text-white"
      >
        <CheckCircle2 size={18} strokeWidth={2.25} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium text-[var(--site-fg)]">
          Added to bookmarks
        </span>
        <span className="text-xs text-[var(--site-fg-muted)]">
          Find it under the Bookmarked tab in the sidebar.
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
