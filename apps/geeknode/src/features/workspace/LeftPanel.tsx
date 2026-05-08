import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ArrowUp, Check, ImageOff, Paperclip, Pencil, X } from "lucide-react";
import { Modal, Textarea, VisuallyHidden } from "@geeklego/ui";
import {
  useWorkspaceContextStore,
  type ChatMessage,
  type WorkspaceScreen,
} from "@/stores/workspaceContext";
import { useSimulationStore } from "@/stores/simulation";
import { streamChat } from "@/lib/api/client";

interface LeftPanelProps {
  projectId: string;
  /**
   * Triggered by the "Re-simulate" button in the composer. When called from
   * a chat submit, the corresponding user-message id is passed so the
   * "Simulation Done in Xs ✓" chip can stamp on that bubble.
   */
  onResimulate: (messageId?: string) => void;
  isResimulating: boolean;
  isDirty: boolean;
}

/** Format a duration in ms as "56s" or "1m 2s". */
function formatSimDuration(ms: number): string {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

const SimulationStatusChip = memo(function SimulationStatusChip({
  ms,
}: {
  ms: number;
}) {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-[var(--space-1_5,var(--space-1))] rounded-[var(--radius-full)] px-[var(--space-1)] text-[10px] font-medium uppercase tracking-widest text-[var(--node-color-success)]"
    >
      Simulation Done in {formatSimDuration(ms)}
      <Check size={11} strokeWidth={2.25} aria-hidden="true" />
    </span>
  );
});
SimulationStatusChip.displayName = "SimulationStatusChip";

const newScreenId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `s_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

/**
 * LeftPanel — Phase 7d v2.
 *
 * The original brief (context + screens) renders as the first chat bubble.
 * The user's only ongoing surface is the "Make changes" composer, which:
 *   • Submits a refinement message AND triggers re-simulate.
 *   • Has an inline Edit-context affordance (pencil → expands a textarea).
 *   • Has an Attach affordance (paperclip → image file picker).
 */
export const LeftPanel = memo(function LeftPanel({
  projectId,
  onResimulate,
  isResimulating,
  isDirty,
}: LeftPanelProps) {
  const entry = useWorkspaceContextStore((s) => s.byProject[projectId]);
  const setContext = useWorkspaceContextStore((s) => s.setContext);
  const addScreens = useWorkspaceContextStore((s) => s.addScreens);
  const removeScreen = useWorkspaceContextStore((s) => s.removeScreen);
  const addMessage = useWorkspaceContextStore((s) => s.addMessage);
  const appendToMessage = useWorkspaceContextStore((s) => s.appendToMessage);
  const markDirty = useSimulationStore((s) => s.markDirty);

  const streamRef = useRef<HTMLDivElement>(null);
  const messageCount = entry?.messages.length ?? 0;
  // Lifted: the edit-context affordance now lives below the context bubble,
  // but the editor panel itself still renders inside the Composer. Sharing
  // state lets either surface toggle the same drawer.
  const [editingContext, setEditingContext] = useState(false);

  useLayoutEffect(() => {
    const el = streamRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messageCount]);

  const handleEditContext = useCallback(
    (next: string) => {
      setContext(projectId, next);
      markDirty(projectId);
    },
    [projectId, setContext, markDirty]
  );

  const handleAttach = useCallback(
    (files: File[]) => {
      if (!files.length) return;
      Promise.all(
        files.map(
          (f) =>
            new Promise<WorkspaceScreen>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                resolve({ id: newScreenId(), name: f.name, dataUrl: String(reader.result) });
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(f);
            })
        )
      ).then((screens) => {
        addScreens(projectId, screens);
        markDirty(projectId);
      });
    },
    [projectId, addScreens, markDirty]
  );

  const handleRemoveScreen = useCallback(
    (screenId: string) => {
      removeScreen(projectId, screenId);
      markDirty(projectId);
    },
    [projectId, removeScreen, markDirty]
  );

  const handleSubmitChange = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      let userMsgId: string | undefined;
      if (trimmed) {
        const userMsg = addMessage(projectId, { role: "user", content: trimmed });
        userMsgId = userMsg.id;
        markDirty(projectId);

        // Open an empty assistant bubble and stream deltas into it.
        const ack = addMessage(projectId, { role: "assistant", content: "" });
        const brief = entry?.context ?? "";
        const history = [
          ...(entry?.messages ?? [])
            .filter((m): m is ChatMessage & { role: "user" | "assistant" } =>
              m.role === "user" || m.role === "assistant"
            )
            .map((m) => ({ role: m.role, content: m.content })),
          { role: "user" as const, content: trimmed },
        ];

        (async () => {
          try {
            for await (const delta of streamChat({
              projectId,
              brief,
              messages: history,
            })) {
              appendToMessage(projectId, ack.id, delta);
            }
            // If the stream completed but produced nothing, fall back to a
            // neutral ack so the bubble doesn't sit empty.
            const final = useWorkspaceContextStore
              .getState()
              .byProject[projectId]?.messages.find((m) => m.id === ack.id);
            if (final && !final.content) {
              appendToMessage(
                projectId,
                ack.id,
                "Got it — applying your changes to the next run."
              );
            }
          } catch {
            appendToMessage(
              projectId,
              ack.id,
              "I couldn't reach the refinement service. Your message is saved — we'll retry on the next re-simulate."
            );
          }
        })();
      }
      onResimulate(userMsgId);
    },
    [projectId, entry, addMessage, appendToMessage, markDirty, onResimulate]
  );

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-[var(--site-surface)]">
      <header className="mx-[12px] flex shrink-0 items-center gap-[var(--space-2)] border-b border-[var(--site-border)] px-[var(--space-3)] pt-[var(--space-4)] pb-[var(--space-3)]">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--site-fg-muted)]">
          Context
        </h2>
      </header>

      <div
        ref={streamRef}
        role="log"
        aria-live="polite"
        aria-label="Project context and conversation"
        className="mx-[12px] flex min-h-0 flex-1 flex-col overflow-y-auto px-[var(--space-3)] py-[var(--space-4)]"
      >
        <ol className="flex flex-col gap-[var(--space-3)]">
          <li>
            <ContextBubble
              context={entry?.context ?? ""}
              screens={entry?.screens ?? []}
              onEditContext={handleEditContext}
              onRemoveScreen={handleRemoveScreen}
              onEditRequest={() => setEditingContext(true)}
              isEditing={editingContext}
            />
            {entry?.lastSimulationMs ? (
              <div className="mt-[var(--space-1)] ps-[var(--space-1)]">
                <SimulationStatusChip ms={entry.lastSimulationMs} />
              </div>
            ) : null}
          </li>
          {(entry?.messages ?? []).map((m) => (
            <li key={m.id}>
              <ChatBubble message={m} />
              {m.role === "user" && m.simulationMs ? (
                <div className="mt-[var(--space-1)] flex justify-end pe-[var(--space-1)]">
                  <SimulationStatusChip ms={m.simulationMs} />
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      <Composer
        onAttach={handleAttach}
        onSubmit={handleSubmitChange}
        isResimulating={isResimulating}
        isDirty={isDirty}
      />

      <EditBriefModal
        isOpen={editingContext}
        initial={entry?.context ?? ""}
        onClose={() => setEditingContext(false)}
        onSave={(next) => {
          handleEditContext(next);
          setEditingContext(false);
        }}
      />
    </section>
  );
});
LeftPanel.displayName = "LeftPanel";

/* ─── Context bubble (the original brief, rendered as message zero) ── */

interface ContextBubbleProps {
  context: string;
  screens: WorkspaceScreen[];
  onEditContext: (next: string) => void;
  onRemoveScreen: (screenId: string) => void;
  /** Open the brief editor (rendered inside the Composer). */
  onEditRequest: () => void;
  isEditing: boolean;
}

const ContextBubble = memo(function ContextBubble({
  context,
  screens,
  onRemoveScreen,
  onEditRequest,
  isEditing,
}: ContextBubbleProps) {
  const isEmpty = !context.trim() && screens.length === 0;
  return (
    <div className="flex flex-col items-start gap-[var(--space-1)]">
      <div className="max-w-[94%] rounded-[14px] bg-[color-mix(in_oklab,_var(--color-light-violet)_55%,_var(--site-surface))] px-[var(--space-3)] py-[var(--space-3)] text-[13px] leading-[1.55] text-[var(--site-fg)]">
        {isEmpty ? (
          <p className="italic text-[var(--site-fg-muted)]">
            No project brief yet — use the pencil below to add one.
          </p>
        ) : (
          <>
            {context.trim() ? (
              <p className="whitespace-pre-wrap">{context}</p>
            ) : null}
            {screens.length > 0 ? (
              <ul
                className="mt-[var(--space-2)] flex flex-wrap gap-[var(--space-2)]"
                aria-label="Attached screens"
              >
                {screens.map((screen) => (
                  <li key={screen.id}>
                    <ScreenThumbnail screen={screen} onRemove={onRemoveScreen} />
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
      </div>
      <div className="flex items-center gap-[var(--space-2)] px-[var(--space-1)]">
        <span className="text-[10px] uppercase tracking-widest text-[var(--site-fg-muted)]">
          Brief
        </span>
        <button
          type="button"
          onClick={onEditRequest}
          aria-label="Edit this brief"
          aria-pressed={isEditing}
          className="inline-flex items-center gap-[var(--space-1)] rounded-[var(--radius-pill)] px-[var(--space-2)] py-[2px] text-[10px] uppercase tracking-widest text-[var(--color-action-primary)] transition-colors hover:bg-[var(--site-bg-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] aria-pressed:bg-[var(--site-bg-muted)]"
        >
          <Pencil size={11} strokeWidth={1.75} aria-hidden="true" />
          Edit this
        </button>
      </div>
    </div>
  );
});
ContextBubble.displayName = "ContextBubble";

interface ScreenThumbnailProps {
  screen: WorkspaceScreen;
  onRemove: (screenId: string) => void;
}

const ScreenThumbnail = memo(function ScreenThumbnail({
  screen,
  onRemove,
}: ScreenThumbnailProps) {
  return (
    <div className="group relative h-32 w-24 overflow-hidden rounded-[var(--radius-md)] border border-[var(--site-border)] bg-[var(--site-bg-muted)] shadow-[var(--shadow-sm)]">
      {screen.dataUrl ? (
        <img
          src={screen.dataUrl}
          alt={screen.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <span
          className="flex h-full w-full flex-col items-center justify-center gap-[var(--space-1)] px-[var(--space-1)] text-center text-[10px] text-[var(--site-fg-muted)]"
          title={screen.name}
        >
          <ImageOff size={20} strokeWidth={1.5} aria-hidden="true" />
          <span className="line-clamp-2 break-all">{screen.name}</span>
          <VisuallyHidden>Preview unavailable after reload</VisuallyHidden>
        </span>
      )}
      <button
        type="button"
        onClick={() => onRemove(screen.id)}
        aria-label={`Remove ${screen.name}`}
        className="absolute end-[2px] top-[2px] grid h-4 w-4 place-items-center rounded-[var(--radius-full)] bg-black/60 text-white opacity-0 transition-opacity hover:bg-black/80 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] group-hover:opacity-100"
      >
        <X size={10} strokeWidth={2.25} />
      </button>
    </div>
  );
});
ScreenThumbnail.displayName = "ScreenThumbnail";

/* ─── Chat bubble for user/assistant messages ─────────────────────── */

const ChatBubble = memo(function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div
      className={[
        "flex flex-col gap-[var(--space-1)]",
        isUser ? "items-end" : "items-start",
      ].join(" ")}
    >
      <div
        className={[
          "max-w-[88%] rounded-[14px] px-[var(--space-3)] py-[var(--space-2_5,var(--space-2))] text-[13px] leading-[1.55] text-[var(--site-fg)]",
          isUser
            ? "border border-[color-mix(in_oklab,_var(--color-light-violet)_70%,_transparent)] bg-transparent"
            : "bg-[color-mix(in_oklab,_var(--color-light-violet)_55%,_var(--site-surface))]",
        ].join(" ")}
      >
        {message.content}
      </div>
      <span className="px-[var(--space-1)] text-[10px] uppercase tracking-widest text-[var(--site-fg-muted)]">
        {isUser ? "You" : "Assistant"}
      </span>
    </div>
  );
});
ChatBubble.displayName = "ChatBubble";

/* ─── Composer ────────────────────────────────────────────────────── */

interface ComposerProps {
  onAttach: (files: File[]) => void;
  onSubmit: (text: string) => void;
  isResimulating: boolean;
  isDirty: boolean;
}

const Composer = memo(function Composer({
  onAttach,
  onSubmit,
  isResimulating,
  isDirty,
}: ComposerProps) {
  const [draft, setDraft] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const trimmed = draft.trim();
  const canSubmit = !isResimulating && (trimmed.length > 0 || isDirty);

  const handleSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!canSubmit) return;
      onSubmit(draft);
      setDraft("");
    },
    [canSubmit, draft, onSubmit]
  );

  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      onAttach(files);
      e.target.value = "";
    },
    [onAttach]
  );

  return (
    <div className="shrink-0 bg-[var(--site-surface)] px-[var(--space-4)] pb-[var(--space-4)] pt-[var(--space-3)]">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-[var(--space-2)] rounded-[var(--radius-pill)] border border-[var(--site-border)] bg-[var(--site-surface)] py-[5px] ps-[var(--space-3)] pe-[5px] transition-colors focus-within:border-[color-mix(in_oklab,_var(--color-action-primary)_55%,_var(--site-border))]"
      >
        <label htmlFor="workspace-make-changes" className="sr-only">
          Describe a change
        </label>

        <button
          type="button"
          onClick={handleAttachClick}
          aria-label="Attach screens"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-full)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
        >
          <Paperclip size={15} strokeWidth={1.75} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />

        <input
          id="workspace-make-changes"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Make changes…"
          autoComplete="off"
          className="min-w-0 flex-1 border-0 bg-transparent text-[13px] leading-none text-[var(--site-fg)] placeholder:text-[var(--site-fg-muted)] focus:outline-none focus:ring-0"
        />

        <button
          type="submit"
          disabled={!canSubmit}
          aria-busy={isResimulating}
          aria-label={isResimulating ? "Simulating" : "Re-simulate"}
          className="gn-btn-gradient grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-full)] text-white disabled:cursor-not-allowed"
        >
          <ArrowUp
            size={15}
            strokeWidth={2.25}
            aria-hidden="true"
            className={isResimulating ? "animate-pulse" : ""}
          />
        </button>
      </form>
    </div>
  );
});
Composer.displayName = "Composer";

/* ─── Edit-brief modal ────────────────────────────────────────────── */

interface EditBriefModalProps {
  isOpen: boolean;
  initial: string;
  onClose: () => void;
  onSave: (next: string) => void;
}

function EditBriefModal({
  isOpen,
  initial,
  onClose,
  onSave,
}: EditBriefModalProps) {
  const [draft, setDraft] = useState(initial);

  useEffect(() => {
    if (isOpen) setDraft(initial);
  }, [isOpen, initial]);

  const isDirty = draft !== initial;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" title="Edit brief">
      <Modal.Body>
        <div className="flex flex-col gap-[var(--space-2)] p-[var(--space-2)]">
          <label
            htmlFor="brief-editor-textarea"
            className="text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]"
          >
            Project brief
          </label>
          <Textarea
            id="brief-editor-textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={8}
            resize="vertical"
            placeholder="Describe the flow, the user, the goal…"
            autoFocus
          />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <div className="flex w-full items-center justify-end gap-[var(--space-2)]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius-pill)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium text-[var(--site-fg)] transition-colors hover:bg-[var(--site-bg-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!isDirty}
            onClick={() => onSave(draft)}
            className="gn-btn-gradient inline-flex items-center gap-[var(--space-2)] rounded-[var(--radius-pill-cta,var(--radius-pill))] px-[var(--space-4)] py-[var(--space-2)] text-[13px] font-semibold leading-none disabled:cursor-not-allowed"
          >
            Save brief
          </button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}
