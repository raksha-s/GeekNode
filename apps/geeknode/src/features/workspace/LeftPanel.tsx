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
import { ImageOff, MessageCircle, Paperclip, Pencil, Sparkles, X } from "lucide-react";
import { Input, Textarea, VisuallyHidden } from "@geeklego/ui";
import {
  useWorkspaceContextStore,
  type ChatMessage,
  type WorkspaceScreen,
} from "@/stores/workspaceContext";
import { useSimulationStore } from "@/stores/simulation";
import { streamChat } from "@/lib/api/client";

interface LeftPanelProps {
  projectId: string;
  /** Triggered by the "Re-simulate" button in the composer. */
  onResimulate: () => void;
  isResimulating: boolean;
  isDirty: boolean;
}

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
      if (trimmed) {
        addMessage(projectId, { role: "user", content: trimmed });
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
      onResimulate();
    },
    [projectId, entry, addMessage, appendToMessage, markDirty, onResimulate]
  );

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-[var(--site-surface)]">
      <header className="flex shrink-0 items-center gap-[var(--space-2)] border-b border-[var(--site-border)] px-[var(--space-4)] py-[var(--space-3)]">
        <MessageCircle
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className="text-[var(--color-action-primary)]"
        />
        <h2 className="text-sm font-medium text-[var(--site-fg)]">Context &amp; chat</h2>
      </header>

      <div
        ref={streamRef}
        role="log"
        aria-live="polite"
        aria-label="Project context and conversation"
        className="min-h-0 flex-1 overflow-y-auto px-[var(--space-4)] py-[var(--space-3)]"
      >
        <ol className="flex flex-col gap-[var(--space-3)]">
          <li>
            <ContextBubble
              context={entry?.context ?? ""}
              screens={entry?.screens ?? []}
              onEditContext={handleEditContext}
              onRemoveScreen={handleRemoveScreen}
            />
          </li>
          {(entry?.messages ?? []).map((m) => (
            <li key={m.id}>
              <ChatBubble message={m} />
            </li>
          ))}
        </ol>
      </div>

      <Composer
        context={entry?.context ?? ""}
        onEditContext={handleEditContext}
        onAttach={handleAttach}
        onSubmit={handleSubmitChange}
        isResimulating={isResimulating}
        isDirty={isDirty}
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
}

const ContextBubble = memo(function ContextBubble({
  context,
  screens,
  onRemoveScreen,
}: ContextBubbleProps) {
  const isEmpty = !context.trim() && screens.length === 0;
  return (
    <div className="flex flex-col items-start gap-[var(--space-1)]">
      <div className="max-w-[92%] rounded-[var(--radius-lg)] bg-[color-mix(in_oklab,_var(--color-light-violet)_45%,_var(--site-surface))] px-[var(--space-3)] py-[var(--space-3)] text-sm leading-relaxed text-[var(--site-fg)]">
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
      <span className="px-[var(--space-1)] text-[10px] uppercase tracking-widest text-[var(--site-fg-muted)]">
        Brief
      </span>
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
    <div className="group relative h-[68px] w-[52px] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--site-border)] bg-[var(--site-surface)]">
      {screen.dataUrl ? (
        <img
          src={screen.dataUrl}
          alt={screen.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <span
          className="flex h-full w-full items-center justify-center text-[var(--site-fg-muted)]"
          title={screen.name}
        >
          <ImageOff size={16} strokeWidth={1.5} aria-hidden="true" />
          <VisuallyHidden>{screen.name}</VisuallyHidden>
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
          "max-w-[85%] rounded-[var(--radius-lg)] px-[var(--space-3)] py-[var(--space-2)] text-sm leading-relaxed text-[var(--site-fg)]",
          /* Reference style:
           *   user (you)    → light-violet outline, transparent fill
           *   assistant     → light-violet solid fill, no border
           */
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
  context: string;
  onEditContext: (next: string) => void;
  onAttach: (files: File[]) => void;
  onSubmit: (text: string) => void;
  isResimulating: boolean;
  isDirty: boolean;
}

const Composer = memo(function Composer({
  context,
  onEditContext,
  onAttach,
  onSubmit,
  isResimulating,
  isDirty,
}: ComposerProps) {
  const [draft, setDraft] = useState("");
  const [editingContext, setEditingContext] = useState(false);
  const [contextDraft, setContextDraft] = useState(context);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep the editor draft in sync if context changes externally while closed.
  useEffect(() => {
    if (!editingContext) setContextDraft(context);
  }, [context, editingContext]);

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
      // Reset so the same file can be re-selected later.
      e.target.value = "";
    },
    [onAttach]
  );

  const handleSaveContext = useCallback(() => {
    onEditContext(contextDraft);
    setEditingContext(false);
  }, [contextDraft, onEditContext]);

  const handleCancelEdit = useCallback(() => {
    setContextDraft(context);
    setEditingContext(false);
  }, [context]);

  return (
    <div className="shrink-0 border-t border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-4)] pb-[var(--space-3)] pt-[var(--space-3)]">
      <h3 className="mb-[var(--space-2)] text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
        Make changes
      </h3>

      {editingContext ? (
        <div className="mb-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--site-border)] bg-[var(--site-bg-muted)] p-[var(--space-3)]">
          <label
            htmlFor="primary-context-editor"
            className="mb-[var(--space-2)] block text-xs font-medium text-[var(--site-fg)]"
          >
            Edit primary context
          </label>
          <Textarea
            id="primary-context-editor"
            value={contextDraft}
            onChange={(e) => setContextDraft(e.target.value)}
            rows={4}
            resize="vertical"
            placeholder="Describe the flow, the user, the goal…"
            autoFocus
          />
          <div className="mt-[var(--space-2)] flex items-center justify-end gap-[var(--space-2)]">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-[var(--radius-md)] px-[var(--space-3)] py-[var(--space-1)] text-xs font-medium text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-surface)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveContext}
              className="rounded-[var(--radius-md)] bg-[var(--color-action-primary)] px-[var(--space-3)] py-[var(--space-1)] text-xs font-medium text-white transition-colors hover:bg-[var(--color-action-primary-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-surface)]"
            >
              Save
            </button>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-[var(--space-2)]">
        <label htmlFor="workspace-make-changes" className="sr-only">
          Describe a change
        </label>
        <Input
          id="workspace-make-changes"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tweak the brief, ask a what-if…"
          autoComplete="off"
        />

        <div className="flex items-center justify-between gap-[var(--space-2)]">
          <div className="flex items-center gap-[var(--space-1)]">
            <button
              type="button"
              onClick={() => setEditingContext((v) => !v)}
              aria-label="Edit primary context"
              aria-pressed={editingContext}
              className="grid h-8 w-8 place-items-center rounded-[var(--radius-md)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] aria-pressed:bg-[var(--site-bg-muted)] aria-pressed:text-[var(--site-fg)]"
            >
              <Pencil size={14} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={handleAttachClick}
              aria-label="Attach screens"
              className="grid h-8 w-8 place-items-center rounded-[var(--radius-md)] text-[var(--site-fg-muted)] transition-colors hover:bg-[var(--site-bg-muted)] hover:text-[var(--site-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
            >
              <Paperclip size={14} strokeWidth={1.75} />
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
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            aria-busy={isResimulating}
            className="inline-flex shrink-0 items-center gap-[var(--space-2)] rounded-[var(--gn-btn-radius)] bg-[var(--color-action-primary)] px-[var(--space-3)] py-[var(--space-2)] text-sm font-medium text-white transition-colors hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-surface)]"
          >
            <Sparkles
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              className={isResimulating ? "animate-pulse" : ""}
            />
            {isResimulating ? "Simulating…" : "Re-simulate"}
          </button>
        </div>
      </form>
    </div>
  );
});
Composer.displayName = "Composer";
