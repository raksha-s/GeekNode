import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Circle, CheckCircle2, AlertTriangle, XCircle, Clock, Users } from "lucide-react";
import type { FlowNode as FlowNodeT, FlowNodeKind } from "./GraphCanvas.types";

const KIND_META: Record<
  FlowNodeKind,
  { token: string; Icon: typeof Circle; ariaPrefix: string }
> = {
  step:        { token: "var(--site-fg-muted)",       Icon: Circle,         ariaPrefix: "Step" },
  success:     { token: "var(--node-color-success)",  Icon: CheckCircle2,   ariaPrefix: "Success" },
  friction:    { token: "var(--node-color-friction)", Icon: AlertTriangle,  ariaPrefix: "Friction" },
  dropoff:     { token: "var(--node-color-dropoff)",  Icon: XCircle,        ariaPrefix: "Drop-off" },
  hesitation:  { token: "var(--node-color-hesitation)", Icon: Clock,        ariaPrefix: "Hesitation" },
};

/**
 * FlowNode — single node renderer for the GraphCanvas.
 * Color is NEVER the sole carrier of meaning — every kind has a distinct icon.
 */
export const FlowNode = memo(function FlowNode({ data, selected }: NodeProps<FlowNodeT>) {
  const meta = KIND_META[data.kind];
  const { Icon } = meta;
  // Roving-tabindex sequence injected by GraphCanvas. Falls back to focusable
  // when not present so the canvas works in isolation (e.g. Storybook).
  const seq = (data as { _seq?: number })._seq;
  const isFocused = (data as { _focused?: boolean })._focused;
  const tabIndex = typeof seq === "number" ? (isFocused ? 0 : -1) : 0;

  const usersText =
    typeof data.users === "number" ? data.users.toLocaleString() : null;

  return (
    <div
      role="group"
      aria-label={`${meta.ariaPrefix}: ${data.label}${data.sublabel ? `. ${data.sublabel}` : ""}${
        usersText ? `. ${usersText} users` : ""
      }`}
      tabIndex={tabIndex}
      data-node-seq={seq}
      className={[
        "relative flex items-center gap-[var(--space-3)]",
        "min-w-[var(--node-card-min-w)] max-w-[var(--node-card-max-w)]",
        "rounded-[var(--radius-lg)] bg-[var(--site-surface)]",
        "px-[var(--space-4)] py-[var(--space-4)]",
        "border border-[var(--site-border)] shadow-[var(--shadow-sm)]",
        "transition-shadow hover:shadow-[var(--shadow-md)]",
        "focus:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-action-primary)]",
        selected ? "shadow-[0_0_0_2px_var(--color-action-primary)]" : "",
      ]
        .join(" ")
        .trim()}
      style={{ borderInlineStartWidth: 4, borderInlineStartColor: meta.token }}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-0 !bg-[var(--site-border)]"
      />
      <span
        aria-hidden="true"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--radius-md)]"
        style={{
          backgroundColor: `color-mix(in oklab, ${meta.token} 14%, transparent)`,
          color: meta.token,
        }}
      >
        <Icon size={18} strokeWidth={2} />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium text-[var(--site-fg)]">{data.label}</span>
        {data.sublabel ? (
          <span className="truncate text-xs text-[var(--site-fg-muted)]">{data.sublabel}</span>
        ) : null}
      </div>
      {usersText ? (
        <span
          aria-hidden="true"
          title={`${usersText} users reach this step`}
          className="ms-auto inline-flex shrink-0 items-center gap-[var(--space-1)] rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--site-fg)_6%,_transparent)] px-[var(--space-2)] py-[var(--space-1)] text-xs font-medium tabular-nums text-[var(--site-fg-muted)]"
        >
          <Users size={12} strokeWidth={2} aria-hidden="true" />
          {usersText}
        </span>
      ) : null}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-0 !bg-[var(--site-border)]"
      />
    </div>
  );
});
FlowNode.displayName = "FlowNode";
