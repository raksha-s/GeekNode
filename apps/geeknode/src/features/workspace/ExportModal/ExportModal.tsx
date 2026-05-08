import { memo, useCallback, useMemo, useState } from "react";
import { Modal } from "@geeklego/ui";
import { Download, FileJson, FileText, FileType, Loader2 } from "lucide-react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import type { ScenarioTag } from "@/stores/projects";
import type { FlowEdge, FlowNode } from "@/components/organisms/GraphCanvas/GraphCanvas.types";
import { buildCumulativeInsights, type CumulativeInsights } from "../buildInsights";
import type { ExportFormat, ExportModalProps } from "./ExportModal.types";

const FORMAT_OPTIONS: Array<{
  value: ExportFormat;
  label: string;
  description: string;
  icon: typeof FileText;
}> = [
  {
    value: "md",
    label: "Markdown (.md)",
    description: "Structured \"what to do next\" report — readable in any markdown viewer.",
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
    description: "Two pages: graph canvas and an insights report rendered as text.",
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
  if (ext === "md") return "Userbehavior.md";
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

function buildMarkdown(props: ExportModalProps): string {
  const { projectName, sim, totalUsers, briefContext, refinements } = props;
  const activeScenario = sim.activeScenario;
  const insights = buildCumulativeInsights(sim, totalUsers, briefContext ?? "");
  const cumulative = sim.cumulative;
  const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];

  const lines: string[] = [];

  // ── Header ────────────────────────────────────────────────────
  lines.push(`# ${projectName} — Simulation Report`);
  lines.push("");
  lines.push(`- **Active scenario:** ${SCENARIO_LABEL[activeScenario]}`);
  lines.push(`- **Run at:** ${new Date(sim.lastRunAt).toISOString()}`);
  lines.push(`- **Total simulated users:** ${totalUsers.toLocaleString()}`);
  lines.push(`- **Cumulative success rate:** ${insights.successRate}%`);
  lines.push("");

  // ── What to do next (recommendations first — this is the point) ─
  if (insights.recommendations.length > 0) {
    lines.push("## What to do next");
    lines.push("");
    insights.recommendations.forEach((r, i) => {
      lines.push(`${i + 1}. ${r}`);
    });
    lines.push("");
  }

  // ── Summary ───────────────────────────────────────────────────
  lines.push("## Summary");
  lines.push("");
  lines.push(insights.summary);
  lines.push("");

  // ── Outcome distribution ──────────────────────────────────────
  lines.push("## Outcome distribution");
  lines.push("");
  lines.push("| Scenario | Share | Users |");
  lines.push("| --- | ---: | ---: |");
  for (const row of insights.distribution) {
    lines.push(
      `| ${SCENARIO_LABEL[row.tag]} | ${row.percent}% | ${row.users.toLocaleString()} |`
    );
  }
  lines.push("");

  // ── Top friction / dropoff (cumulative view) ──────────────────
  if (insights.topFriction || insights.topDropoff) {
    lines.push("## Friction & drop-off highlights");
    lines.push("");
    if (insights.topFriction) {
      lines.push(`- **Top friction:** ${insights.topFriction.label}`);
    }
    if (insights.topDropoff) {
      lines.push(`- **Largest drop-off:** ${insights.topDropoff.label}`);
    }
    lines.push("");
  }

  // ── Per-scenario data ─────────────────────────────────────────
  lines.push("## Per-scenario breakdown");
  lines.push("");
  for (const tag of tags) {
    const graph = sim.scenarios[tag];
    if (!graph) continue;
    const perScenario = cumulative?.perScenario[tag];
    lines.push(`### ${SCENARIO_LABEL[tag]}${tag === activeScenario ? " (active)" : ""}`);
    lines.push("");
    if (perScenario) {
      lines.push(`- **Conversion:** ${Math.round(perScenario.conversion)}%`);
      if (perScenario.topFriction.length > 0) {
        lines.push(`- **Top friction:**`);
        for (const f of perScenario.topFriction) lines.push(`  - ${f}`);
      }
      if (perScenario.topDropoff.length > 0) {
        lines.push(`- **Top drop-off:**`);
        for (const d of perScenario.topDropoff) lines.push(`  - ${d}`);
      }
      lines.push("");
    }

    // Flow nodes
    lines.push(`**Flow nodes** (${graph.nodes.length})`);
    lines.push("");
    for (const n of graph.nodes as FlowNode[]) {
      const kind = KIND_TAG[n.data.kind] ?? n.data.kind;
      const users =
        n.data.users !== undefined ? ` — ${n.data.users.toLocaleString()} users` : "";
      const sub = n.data.sublabel ? ` _(${n.data.sublabel})_` : "";
      lines.push(`- \`${kind}\` **${n.data.label}**${sub}${users}`);
    }
    lines.push("");

    // Edges
    if (graph.edges.length > 0) {
      lines.push(`**Edges**`);
      lines.push("");
      const nodeNames = new Map(graph.nodes.map((n) => [n.id, n.data.label]));
      for (const e of graph.edges as FlowEdge[]) {
        const from = nodeNames.get(e.source) ?? e.source;
        const to = nodeNames.get(e.target) ?? e.target;
        const label = edgeLabel(e);
        lines.push(`- ${from} → ${to}${label ? ` — ${label}` : ""}`);
      }
      lines.push("");
    }
  }

  // ── Original brief ────────────────────────────────────────────
  if (briefContext?.trim()) {
    lines.push("## Original brief");
    lines.push("");
    lines.push(briefContext.trim());
    lines.push("");
  }

  // ── Refinements ───────────────────────────────────────────────
  if (refinements && refinements.length > 0) {
    lines.push("## Refinements");
    lines.push("");
    refinements.forEach((r, i) => {
      lines.push(`${i + 1}. ${r}`);
    });
    lines.push("");
  }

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

const SCENARIO_LABELS: Record<ScenarioTag, string> = SCENARIO_LABEL;

/**
 * Render the insights report as native PDF text on a portrait A4 page.
 * Wraps long lines, paginates with addPage when content overflows, so the
 * full insights set is always included even on long reports.
 */
function renderInsightsTextPage(
  pdf: jsPDF,
  insights: CumulativeInsights,
  meta: {
    projectName: string;
    scenario: ScenarioTag;
    totalUsers: number;
    lastRunLabel: string;
    briefContext?: string;
    refinements?: string[];
    perScenario?: Record<ScenarioTag, { topFriction: string[]; topDropoff: string[]; conversion: number }>;
  }
): void {
  pdf.addPage("a4", "portrait");
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const marginX = 48;
  const marginTop = 56;
  const marginBottom = 56;
  const contentW = pageW - marginX * 2;
  let y = marginTop;

  const ensureSpace = (need: number) => {
    if (y + need > pageH - marginBottom) {
      pdf.addPage("a4", "portrait");
      y = marginTop;
    }
  };

  const writeWrapped = (text: string, opts: { size: number; lineHeight?: number; bold?: boolean; color?: [number, number, number]; gapAfter?: number }) => {
    const { size, bold, color, gapAfter = 0 } = opts;
    const lineHeight = opts.lineHeight ?? size * 1.35;
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    if (color) pdf.setTextColor(color[0], color[1], color[2]);
    else pdf.setTextColor(20, 20, 20);
    const lines = pdf.splitTextToSize(text, contentW) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight);
      pdf.text(line, marginX, y);
      y += lineHeight;
    }
    if (gapAfter) y += gapAfter;
  };

  const writeSectionTitle = (text: string) => {
    ensureSpace(24);
    y += 6;
    writeWrapped(text.toUpperCase(), {
      size: 9,
      bold: true,
      color: [120, 120, 130],
      gapAfter: 4,
    });
  };

  const writeDivider = () => {
    ensureSpace(8);
    pdf.setDrawColor(220, 220, 225);
    pdf.setLineWidth(0.5);
    pdf.line(marginX, y, pageW - marginX, y);
    y += 10;
  };

  // ── Header
  writeWrapped("GEEKNODE SIMULATION REPORT", {
    size: 9,
    bold: true,
    color: [120, 120, 130],
    gapAfter: 4,
  });
  writeWrapped(meta.projectName, { size: 22, bold: true, gapAfter: 4 });
  writeWrapped(
    `Scenario: ${SCENARIO_LABELS[meta.scenario]} · ${meta.totalUsers.toLocaleString()} simulated users · Last run ${meta.lastRunLabel}`,
    { size: 10, color: [100, 100, 110], gapAfter: 8 }
  );
  writeDivider();

  // ── Success rate
  writeSectionTitle("Success rate");
  writeWrapped(
    `${insights.successRate}%  of ${insights.totalUsers.toLocaleString()} simulated users`,
    { size: 22, bold: true, gapAfter: 12 }
  );

  // ── Summary
  if (insights.summary?.trim()) {
    writeSectionTitle("Summary");
    writeWrapped(insights.summary, { size: 11, gapAfter: 10 });
  }

  // ── Outcome distribution
  writeSectionTitle("Outcome distribution");
  for (const row of insights.distribution) {
    writeWrapped(
      `${SCENARIO_LABELS[row.tag]}  —  ${row.percent}% · ${row.users.toLocaleString()} users`,
      { size: 11, bold: true, gapAfter: 1 }
    );
    const def = insights.definitions[row.tag];
    if (def) {
      writeWrapped(def, { size: 10, color: [110, 110, 120], gapAfter: 6 });
    }
  }
  y += 4;

  // ── Where users struggle
  if (insights.topFriction || insights.topDropoff) {
    writeSectionTitle("Where users struggle");
    if (insights.topFriction) {
      writeWrapped(`Top friction:  ${insights.topFriction.label}`, {
        size: 11,
        gapAfter: 4,
      });
    }
    if (insights.topDropoff) {
      writeWrapped(`Largest drop-off:  ${insights.topDropoff.label}`, {
        size: 11,
        gapAfter: 8,
      });
    }
  }

  // ── Recommendations
  if (insights.recommendations.length > 0) {
    writeSectionTitle("Recommendations");
    insights.recommendations.forEach((rec, i) => {
      writeWrapped(`${i + 1}.  ${rec}`, { size: 11, gapAfter: 4 });
    });
    y += 4;
  }

  // ── Per-scenario breakdown
  if (meta.perScenario) {
    writeSectionTitle("Per-scenario breakdown");
    const tags: ScenarioTag[] = ["best", "expected", "worst", "new"];
    for (const tag of tags) {
      const ps = meta.perScenario[tag];
      if (!ps) continue;
      writeWrapped(
        `${SCENARIO_LABELS[tag]}  —  Conversion ${Math.round(ps.conversion)}%`,
        { size: 11, bold: true, gapAfter: 2 }
      );
      if (ps.topFriction.length > 0) {
        writeWrapped(`Top friction: ${ps.topFriction.join("; ")}`, {
          size: 10,
          color: [110, 110, 120],
          gapAfter: 2,
        });
      }
      if (ps.topDropoff.length > 0) {
        writeWrapped(`Top drop-off: ${ps.topDropoff.join("; ")}`, {
          size: 10,
          color: [110, 110, 120],
          gapAfter: 6,
        });
      } else {
        y += 4;
      }
    }
  }

  // ── Original brief
  if (meta.briefContext?.trim()) {
    writeSectionTitle("Original brief");
    writeWrapped(meta.briefContext.trim(), { size: 10, gapAfter: 8 });
  }

  // ── Refinements
  if (meta.refinements && meta.refinements.length > 0) {
    writeSectionTitle("Refinements");
    meta.refinements.forEach((r, i) => {
      writeWrapped(`${i + 1}.  ${r}`, { size: 10, gapAfter: 3 });
    });
  }

  // ── Footer (last page only)
  ensureSpace(20);
  y = pageH - marginBottom + 20;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(140, 140, 150);
  pdf.text(
    `Generated by GeekNode · ${new Date().toISOString().slice(0, 10)}`,
    marginX,
    y
  );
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
  const { isOpen, onClose, projectName, sim, totalUsers, briefContext, refinements } = props;
  const [format, setFormat] = useState<ExportFormat>("md");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      if (format === "md") {
        const blob = new Blob([buildMarkdown(props)], { type: "text/markdown;charset=utf-8" });
        downloadBlob(blob, buildFilename(projectName, scenario, lastRunAt, "md"));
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
      // Give React + xyflow two frames + a buffer to commit layout before
      // we measure / capture the canvas.
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      await new Promise((r) => setTimeout(r, 400));

      let graphImg: CapturedImage;
      try {
        graphImg = await captureImage(graphEl);
      } finally {
        document.body.classList.remove("geeknode-exporting");
      }

      // Page 1: graph image (orientation chosen to fit the canvas aspect).
      const graphLandscape = graphImg.width >= graphImg.height;
      const pdf = new jsPDF({
        orientation: graphLandscape ? "landscape" : "portrait",
        unit: "pt",
        format: "a4",
        compress: true,
      });
      addImagePage(pdf, graphImg, true);

      // Page 2+: native PDF text rendering of all insights. Pagination is
      // automatic when content overflows, so the full report is always
      // present even when recommendations / per-scenario breakdowns are long.
      const insights = buildCumulativeInsights(sim, totalUsers, briefContext ?? "");
      renderInsightsTextPage(pdf, insights, {
        projectName,
        scenario,
        totalUsers,
        lastRunLabel: timeAgo(sim.lastRunAt),
        briefContext,
        refinements,
        perScenario: sim.cumulative?.perScenario,
      });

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
    </>
  );
});
ExportModal.displayName = "ExportModal";
