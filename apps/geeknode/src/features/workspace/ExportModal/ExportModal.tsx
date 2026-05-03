import { memo, useCallback, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Modal } from "@geeklego/ui";
import { Download, FileJson, FileText, FileType, Loader2 } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import type { ScenarioTag } from "@/stores/projects";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import { buildCumulativeInsights } from "../buildInsights";
import { InsightsReport } from "./InsightsReport";
import type { ExportFormat, ExportModalProps } from "./ExportModal.types";

const FORMAT_OPTIONS: Array<{
  value: ExportFormat;
  label: string;
  description: string;
  icon: typeof FileText;
}> = [
  {
    value: "txt",
    label: "Text (.txt)",
    description: "Structured plain-text summary — readable in any editor.",
    icon: FileText,
  },
  {
    value: "json",
    label: "JSON (.json)",
    description: "Full graph + insights payload, machine-readable.",
    icon: FileJson,
  },
  {
    value: "pdf",
    label: "PDF report (.pdf)",
    description: "Two pages: graph canvas and a polished insights report.",
    icon: FileType,
  },
];

const SCENARIO_LABEL: Record<ScenarioTag, string> = {
  best: "Best case",
  expected: "Expected",
  worst: "Worst case",
  new: "New users",
};

const KIND_TAG: Record<string, string> = {
  step: "step",
  success: "success",
  friction: "friction",
  dropoff: "dropoff",
  hesitation: "hesitation",
};

const PNG_TIMEOUT_MS = 25_000;

function slugify(s: string): string {
  return (
    s
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "simulation"
  );
}

function formatYYYYMMDD(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

function buildFilename(
  projectName: string,
  scenario: ScenarioTag,
  lastRunAt: string,
  ext: string
): string {
  return `${slugify(projectName)}-${scenario}-${formatYYYYMMDD(lastRunAt)}.${ext}`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function edgeLabel(edge: FlowEdge): string {
  return typeof edge.label === "string" ? edge.label : "";
}

/** Convert ms-since-now into a coarse human label. */
function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(ms / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function buildTxt(props: ExportModalProps): string {
  const { projectName, sim, totalUsers, briefContext } = props;
  const scenario = sim.activeScenario;
  const insights = buildCumulativeInsights(sim, totalUsers, briefContext ?? "");
  const graph = sim.scenarios[scenario];

  const lines: string[] = [];
  lines.push("GeekNode Simulation Export");
  lines.push("==========================");
  lines.push("");
  lines.push(`Project:       ${projectName}`);
  lines.push(`Scenario:      ${SCENARIO_LABEL[scenario]}`);
  lines.push(`Run at:        ${new Date(sim.lastRunAt).toISOString()}`);
  lines.push(`Total users:   ${totalUsers.toLocaleString()}`);
  lines.push(`Success rate:  ${insights.successRate}%`);
  if (briefContext?.trim()) {
    lines.push("");
    lines.push("Brief");
    lines.push("-----");
    lines.push(briefContext.trim());
  }

  lines.push("");
  lines.push("Summary");
  lines.push("-------");
  lines.push(insights.summary);

  lines.push("");
  lines.push("Outcome distribution");
  lines.push("--------------------");
  for (const row of insights.distribution) {
    lines.push(
      `- ${SCENARIO_LABEL[row.tag].padEnd(12)} ${String(row.percent).padStart(3)}%  (${row.users.toLocaleString()} users)`
    );
  }

  if (insights.topFriction) {
    lines.push("");
    lines.push("Top friction");
    lines.push("------------");
    lines.push(insights.topFriction.label);
  }
  if (insights.topDropoff) {
    lines.push("");
    lines.push("Largest drop-off");
    lines.push("----------------");
    lines.push(insights.topDropoff.label);
  }

  if (insights.recommendations.length > 0) {
    lines.push("");
    lines.push("Recommendations");
    lines.push("---------------");
    insights.recommendations.forEach((r, i) => {
      lines.push(`${i + 1}. ${r}`);
    });
  }

  lines.push("");
  lines.push(`Flow nodes (${SCENARIO_LABEL[scenario]})`);
  lines.push("--------------------------------------");
  for (const n of graph.nodes as FlowNode[]) {
    const tag = KIND_TAG[n.data.kind] ?? n.data.kind;
    const users =
      n.data.users !== undefined ? ` — ${n.data.users.toLocaleString()} users` : "";
    const sub = n.data.sublabel ? ` (${n.data.sublabel})` : "";
    lines.push(`[${tag}] ${n.data.label}${sub}${users}`);
  }

  lines.push("");
  lines.push("Edges");
  lines.push("-----");
  const nodeNames = new Map(graph.nodes.map((n) => [n.id, n.data.label]));
  for (const e of graph.edges as FlowEdge[]) {
    const from = nodeNames.get(e.source) ?? e.source;
    const to = nodeNames.get(e.target) ?? e.target;
    const label = edgeLabel(e);
    lines.push(`${from} -> ${to}${label ? `: ${label}` : ""}`);
  }

  lines.push("");
  return lines.join("\n");
}

function buildJson(props: ExportModalProps): string {
  const { projectId, projectName, sim, totalUsers, briefContext } = props;
  const scenario = sim.activeScenario;
  const insights = buildCumulativeInsights(sim, totalUsers, briefContext ?? "");
  const graph = sim.scenarios[scenario];

  const payload = {
    meta: {
      projectId,
      projectName,
      scenario,
      exportedAt: new Date().toISOString(),
      lastRunAt: sim.lastRunAt,
      totalUsers,
      schemaVersion: 1,
    },
    brief: briefContext ?? "",
    nodes: graph.nodes,
    edges: graph.edges,
    insights: {
      successRate: insights.successRate,
      distribution: insights.distribution,
      definitions: insights.definitions,
      summary: insights.summary,
      topFriction: insights.topFriction ?? null,
      topDropoff: insights.topDropoff ?? null,
      recommendations: insights.recommendations,
    },
    scenarios: sim.scenarios,
    cumulative: sim.cumulative ?? null,
  };
  return JSON.stringify(payload, null, 2);
}

interface CapturedImage {
  dataUrl: string;
  /** Natural pixel width/height of the rasterised image. */
  width: number;
  height: number;
}

/** Capture a DOM element to a PNG dataUrl + size, with a hard timeout. */
async function captureImage(node: HTMLElement, pixelRatio = 3): Promise<CapturedImage> {
  const surfaceBg = getComputedStyle(document.documentElement)
    .getPropertyValue("--site-surface")
    .trim();
  const rect = node.getBoundingClientRect();
  const png = toPng(node, {
    cacheBust: true,
    pixelRatio,
    backgroundColor: surfaceBg || "#ffffff",
    skipFonts: true,
    // Pin captured size to the live DOM rect so off-screen / opacity:0 mounts
    // produce a non-zero canvas even when html-to-image's heuristics get
    // tripped up by absolute positioning.
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  });
  const dataUrl = await Promise.race([
    png,
    new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error("Capture timed out")), PNG_TIMEOUT_MS)
    ),
  ]);
  // Decode to read natural pixel dimensions for jsPDF aspect-fit.
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Failed to decode captured PNG"));
    i.src = dataUrl;
  });
  return { dataUrl, width: img.naturalWidth, height: img.naturalHeight };
}

/** Add a captured image to the PDF, fit-into-page with margins. */
function addImagePage(pdf: jsPDF, img: CapturedImage, isFirst: boolean) {
  if (!isFirst) pdf.addPage();
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 24;
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;
  const ratio = Math.min(maxW / img.width, maxH / img.height);
  const drawW = img.width * ratio;
  const drawH = img.height * ratio;
  const x = (pageW - drawW) / 2;
  const y = (pageH - drawH) / 2;
  pdf.addImage(img.dataUrl, "PNG", x, y, drawW, drawH);
}

/**
 * ExportModal — Phase 9.
 *
 * Three formats:
 *   - TXT  — structured plain-text summary
 *   - JSON — full graph + insights payload (round-trippable)
 *   - PDF  — two-page report: page 1 = fitted graph (controls/minimap
 *            hidden via .geeknode-exporting class); page 2 = a dedicated
 *            <InsightsReport> rendered off-screen at 1200px wide so every
 *            section fits without scrolling.
 */
export const ExportModal = memo(function ExportModal(props: ExportModalProps) {
  const { isOpen, onClose, projectName, sim, totalUsers, briefContext } = props;
  const [format, setFormat] = useState<ExportFormat>("txt");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Mounts the off-screen InsightsReport during capture so html-to-image
   *  can read its computed styles before we tear it down. */
  const [renderReport, setRenderReport] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const scenario = sim.activeScenario;
  const lastRunAt = sim.lastRunAt;

  const filenamePreview = useMemo(
    () => buildFilename(projectName, scenario, lastRunAt, format),
    [format, projectName, scenario, lastRunAt]
  );

  const handleDownload = useCallback(async () => {
    setError(null);
    setBusy(true);
    try {
      if (format === "txt") {
        const blob = new Blob([buildTxt(props)], { type: "text/plain;charset=utf-8" });
        downloadBlob(blob, buildFilename(projectName, scenario, lastRunAt, "txt"));
        onClose();
        return;
      }
      if (format === "json") {
        const blob = new Blob([buildJson(props)], { type: "application/json" });
        downloadBlob(blob, buildFilename(projectName, scenario, lastRunAt, "json"));
        onClose();
        return;
      }

      // ── PDF path ─────────────────────────────────────────────────
      const graphEl = document.querySelector<HTMLElement>('[data-export-target="graph"]');
      if (!graphEl) throw new Error("Graph canvas not found in the DOM.");

      // 1. Toggle export-mode CSS so xyflow controls + minimap are hidden.
      document.body.classList.add("geeknode-exporting");
      // 2. Ask the live ReactFlow instance to fit all nodes into view.
      window.dispatchEvent(new Event("geeknode:fit-view"));
      // 3. Mount the off-screen InsightsReport so it's measurable.
      setRenderReport(true);
      // Give React + xyflow + the off-screen report two frames + a buffer
      // to commit layout before we measure / capture.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => setTimeout(r, 400));

      let graphImg: CapturedImage;
      let reportImg: CapturedImage;
      try {
        graphImg = await captureImage(graphEl);
        const reportEl = reportRef.current;
        if (!reportEl) throw new Error("Insights report failed to mount.");
        const rect = reportEl.getBoundingClientRect();
        if (rect.width < 100 || rect.height < 100) {
          throw new Error(
            `Insights report has zero size (${rect.width}x${rect.height}) — capture would be blank.`
          );
        }
        reportImg = await captureImage(reportEl);
      } finally {
        document.body.classList.remove("geeknode-exporting");
        setRenderReport(false);
      }

      // 4. Pick orientation per page so the image dominates the layout.
      const graphLandscape = graphImg.width >= graphImg.height;
      const pdf = new jsPDF({
        orientation: graphLandscape ? "landscape" : "portrait",
        unit: "pt",
        format: "a4",
        compress: true,
      });
      addImagePage(pdf, graphImg, true);
      // Insights report is portrait-shaped (1200xN with N typically > 1200).
      pdf.addPage("a4", "portrait");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 24;
      const ratio = Math.min((pageW - margin * 2) / reportImg.width, (pageH - margin * 2) / reportImg.height);
      const drawW = reportImg.width * ratio;
      const drawH = reportImg.height * ratio;
      pdf.addImage(
        reportImg.dataUrl,
        "PNG",
        (pageW - drawW) / 2,
        (pageH - drawH) / 2,
        drawW,
        drawH
      );

      const blob = pdf.output("blob");
      downloadBlob(blob, buildFilename(projectName, scenario, lastRunAt, "pdf"));
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setBusy(false);
    }
  }, [format, props, projectName, scenario, lastRunAt, onClose]);

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="md" title="Export simulation">
        <Modal.Body>
          <div className="flex flex-col gap-[var(--space-4)] p-[var(--space-2)]">
            <p className="text-sm text-[var(--site-fg-muted)]">
              Exporting{" "}
              <span className="font-medium text-[var(--site-fg)]">{projectName}</span>
              {" · "}
              <span className="font-medium text-[var(--site-fg)]">
                {SCENARIO_LABEL[scenario]}
              </span>
              .
            </p>

            <fieldset className="flex flex-col gap-[var(--space-2)]">
              <legend className="text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
                Format
              </legend>
              <div role="radiogroup" aria-label="Export format" className="flex flex-col gap-[var(--space-2)]">
                {FORMAT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = opt.value === format;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setFormat(opt.value)}
                      className={[
                        "flex items-start gap-[var(--space-3)] rounded-[var(--radius-md)] border p-[var(--space-3)] text-start transition-colors",
                        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]",
                        selected
                          ? "border-[var(--color-action-primary)] bg-[color-mix(in_oklab,_var(--color-action-primary)_8%,_transparent)]"
                          : "border-[var(--site-border)] bg-[var(--site-surface)] hover:border-[var(--color-action-primary)]",
                      ].join(" ")}
                    >
                      <span
                        aria-hidden="true"
                        className={[
                          "mt-[2px] grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-md)]",
                          selected
                            ? "bg-[var(--color-action-primary)] text-white"
                            : "bg-[var(--site-bg-muted)] text-[var(--site-fg)]",
                        ].join(" ")}
                      >
                        <Icon size={16} strokeWidth={1.75} />
                      </span>
                      <span className="flex min-w-0 flex-col gap-[var(--space-1)]">
                        <span className="text-sm font-medium text-[var(--site-fg)]">
                          {opt.label}
                        </span>
                        <span className="text-xs text-[var(--site-fg-muted)]">
                          {opt.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-col gap-[var(--space-1)] rounded-[var(--radius-md)] border border-dashed border-[var(--site-border)] p-[var(--space-3)]">
              <span className="text-xs font-medium uppercase tracking-widest text-[var(--site-fg-muted)]">
                Filename
              </span>
              <span className="break-all text-sm text-[var(--site-fg)]">
                {filenamePreview}
              </span>
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-[var(--radius-md)] border border-[var(--node-color-friction)] bg-[color-mix(in_oklab,_var(--node-color-friction)_10%,_transparent)] p-[var(--space-3)] text-xs text-[var(--site-fg)]"
              >
                {error}
              </p>
            ) : null}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex w-full items-center justify-end gap-[var(--space-2)]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[var(--gn-btn-radius)] border border-[var(--site-border)] bg-[var(--site-surface)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium text-[var(--site-fg)] transition-colors hover:bg-[var(--site-bg-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={busy}
              aria-busy={busy}
              className="inline-flex items-center gap-[var(--space-2)] rounded-[var(--gn-btn-radius)] bg-[var(--color-action-primary)] px-[var(--space-4)] py-[var(--space-2)] text-sm font-medium text-white transition-colors hover:bg-[var(--color-action-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--site-surface)]"
            >
              {busy ? (
                <Loader2 size={14} strokeWidth={1.75} aria-hidden="true" className="animate-spin" />
              ) : (
                <Download size={14} strokeWidth={1.75} aria-hidden="true" />
              )}
              {busy ? "Preparing…" : "Download"}
            </button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Capture surface for the insights page. Mounted in normal flow at
          fixed-top-left with opacity 0 so the browser computes layout +
          styles correctly (off-screen `left:-10000px` mounts caused
          html-to-image to capture a blank rectangle). The report is
          captured then unmounted. */}
      {renderReport && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={reportRef}
              aria-hidden="true"
              style={{
                position: "fixed",
                left: 0,
                top: 0,
                opacity: 0,
                pointerEvents: "none",
                zIndex: -1,
                width: "1200px",
              }}
            >
              <InsightsReport
                projectName={projectName}
                scenario={scenario}
                sim={sim}
                totalUsers={totalUsers}
                briefContext={briefContext}
                lastRunLabel={timeAgo(sim.lastRunAt)}
              />
            </div>,
            document.body
          )
        : null}
    </>
  );
});
ExportModal.displayName = "ExportModal";
