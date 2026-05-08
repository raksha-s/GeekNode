import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, Sparkles } from "lucide-react";
import { useWizardStore } from "@/stores/wizard";
import { useProjectsStore } from "@/stores/projects";
import {
  flattenWizardFiles,
  useWorkspaceContextStore,
} from "@/stores/workspaceContext";
import { useProjectConfigStore } from "@/stores/projectConfig";
import { useSimulationStore } from "@/stores/simulation";
import { analyzeBrief, simulateProject } from "@/lib/api/client";
import { normaliseScenarios } from "@/features/workspace/normaliseScenarios";
import { WizardLayout } from "./WizardLayout";

/* Whimsical loading copy — rotates as the progress bar fills.
 * One line per quarter of the progress bar (4 lines total). */
const LOADING_COPY = [
  "Scratching my AI brains…",
  "Connecting the dots…",
  "Asking 1,000 imaginary users for opinions…",
  "Polishing the verdict…",
];

const RUN_DURATION_MS = 4400;
const TICK_MS = 100;

/**
 * Heuristic project-name extractor — used as a fallback when /api/analyze
 * is unreachable (offline dev, edge timeout). Tries to assemble a
 * "{ProperName} {Domain} {Type}" title; falls back to first six words.
 */
function deriveProjectName(context: string): string {
  const trimmed = context.trim();
  if (!trimmed) return "Untitled simulation";

  const TYPES = [
    "chatbot", "app", "dashboard", "website", "tool", "platform",
    "agent", "assistant", "game", "store", "service", "portal",
  ];
  const DOMAINS: Array<[RegExp, string]> = [
    [/\be-?commerce\b/i, "E-commerce"],
    [/\bhealthcare\b/i, "Healthcare"],
    [/\bfintech\b/i, "Fintech"],
    [/\beducation\b/i, "Education"],
    [/\bfinance\b/i, "Finance"],
    [/\bretail\b/i, "Retail"],
    [/\btravel\b/i, "Travel"],
    [/\breal\s+estate\b/i, "Real Estate"],
    [/\bsocial\b/i, "Social"],
    [/\bcrypto\b/i, "Crypto"],
    [/\bgaming\b/i, "Gaming"],
    [/\bbanking\b/i, "Banking"],
    [/\binsurance\b/i, "Insurance"],
    [/\bmusic\b/i, "Music"],
    [/\bfood\b/i, "Food"],
    [/\bfitness\b/i, "Fitness"],
  ];

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

  let properName = "";
  const namedMatch = trimmed.match(/\b(?:named|called)\s+([A-Z][a-zA-Z]+)/);
  if (namedMatch) properName = namedMatch[1];

  if (!properName) {
    const tokens = trimmed.split(/\s+/);
    for (let i = 1; i < tokens.length; i++) {
      const t = tokens[i].replace(/[^a-zA-Z]/g, "");
      if (/^[A-Z][a-z]+$/.test(t)) {
        properName = t;
        break;
      }
    }
  }

  const lower = trimmed.toLowerCase();
  const type = TYPES.find((t) => new RegExp(`\\b${t}\\b`).test(lower)) ?? "";

  let domain = "";
  for (const [re, label] of DOMAINS) {
    if (re.test(trimmed)) {
      domain = label;
      break;
    }
  }

  const parts = [properName, domain, type ? cap(type) : ""].filter(Boolean);
  if (parts.length >= 2) return parts.join(" ");

  const first = trimmed.split(/[.\n]/)[0] ?? "";
  const words = first.split(/\s+/).slice(0, 6).join(" ");
  if (words.length >= 4) return words;
  return "Untitled simulation";
}

export const RunningStep = memo(function RunningStep() {
  const navigate = useNavigate();
  const context = useWizardStore((s) => s.context);
  const files = useWizardStore((s) => s.files);
  const wizardConfig = useWizardStore((s) => s.config);
  const reset = useWizardStore((s) => s.reset);
  const createProject = useProjectsStore((s) => s.createProject);
  const ensureWorkspaceContext = useWorkspaceContextStore((s) => s.ensureProject);
  const setLastSimulationMs = useWorkspaceContextStore(
    (s) => s.setLastSimulationMs
  );
  const setScenarioDefinitions = useWorkspaceContextStore(
    (s) => s.setScenarioDefinitions
  );
  const ensureProjectConfig = useProjectConfigStore((s) => s.ensureProject);
  const ensureSimulation = useSimulationStore((s) => s.ensureProject);
  const replaceScenarios = useSimulationStore((s) => s.replaceScenarios);
  const resimulate = useSimulationStore((s) => s.resimulate);

  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const navigatedRef = useRef(false);

  const onCancel = useCallback(() => {
    reset();
    navigate({ to: "/new" });
  }, [navigate, reset]);

  const onRetry = useCallback(() => {
    setError(null);
    setProgress(0);
    setAttempt((a) => a + 1);
  }, []);

  useEffect(() => {
    if (navigatedRef.current) return;
    let cancelled = false;
    setError(null);
    setProgress(0);

    const totalUsers = wizardConfig.userCount ?? 1000;
    const trimmedContext = context.trim();

    const timers: number[] = [];

    /* Progress ticker — climbs to ~95% over RUN_DURATION_MS while the API
     * is in flight. The final jump to 100% happens once the API resolves. */
    const startedAt = performance.now();
    const tickerId = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const pct = Math.min(95, Math.round((elapsed / RUN_DURATION_MS) * 95));
      setProgress(pct);
    }, TICK_MS);
    timers.push(tickerId);

    const minDelay = new Promise<void>((resolve) => {
      timers.push(window.setTimeout(resolve, RUN_DURATION_MS));
    });

    // No brief → skip the API entirely; create the project with seed data.
    // (Same path as before — can't simulate without text.)
    if (!trimmedContext) {
      void minDelay.then(() => {
        if (cancelled || navigatedRef.current) return;
        navigatedRef.current = true;
        const project = createProject({
          name: deriveProjectName(context),
          scenarioTag: "expected",
        });
        ensureWorkspaceContext(project.id, {
          context,
          screens: flattenWizardFiles(files),
        });
        ensureProjectConfig(project.id, wizardConfig);
        reset();
        navigate({ to: "/projects/$id", params: { id: project.id } });
      });
      return () => {
        cancelled = true;
        timers.forEach(window.clearTimeout);
      };
    }

    // The API only echoes `projectId` for request-tracing — any opaque
    // string is fine. We mint the real project record after the API
    // resolves, so simulate can run in parallel with the stepper anim.
    const apiTraceId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `wizard_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    /* Wrap simP rejections so they don't trip Promise.all early — the
     * progress bar must finish (minDelay) before we either navigate to the
     * project or surface an error. Without this wrap, a fast 404/500 would
     * blow past the loading state and flash the error screen instantly. */
    type SimResult =
      | { ok: true; value: Awaited<ReturnType<typeof simulateProject>> }
      | { ok: false; error: Error };
    const simStartedAt = Date.now();
    let simDurationMs = 0;
    const simP: Promise<SimResult> = simulateProject({
      projectId: apiTraceId,
      brief: context,
      refinements: [],
      totalUsers,
    })
      .then((value) => {
        simDurationMs = Date.now() - simStartedAt;
        return ({ ok: true, value }) as SimResult;
      })
      .catch((error: Error) => {
        simDurationMs = Date.now() - simStartedAt;
        return ({ ok: false, error }) as SimResult;
      });
    const analyzeP = analyzeBrief({ brief: context }).catch(() => null);

    Promise.all([minDelay, simP, analyzeP])
      .then(([, simResult, analyzeRes]) => {
        if (cancelled || navigatedRef.current) return;
        // Snap the bar to 100% before we either navigate or flip to error.
        setProgress(100);
        if (!simResult.ok) {
          setError(
            simResult.error?.message?.trim() ||
              "Couldn't reach the simulation service. Check your connection and try again."
          );
          return;
        }
        const simRes = simResult.value;
        navigatedRef.current = true;

        const projectName =
          analyzeRes?.projectName?.trim() || deriveProjectName(context);
        const project = createProject({
          name: projectName,
          scenarioTag: "expected",
        });
        ensureWorkspaceContext(project.id, {
          context,
          screens: flattenWizardFiles(files),
        });
        ensureProjectConfig(project.id, wizardConfig);
        if (analyzeRes?.scenarioDefinitions) {
          setScenarioDefinitions(project.id, analyzeRes.scenarioDefinitions);
        }
        // Record the simulate-call duration so the brief bubble can show
        // "Simulation Done in Xs ✓" the moment the workspace mounts.
        setLastSimulationMs(project.id, simDurationMs);

        const scenarios = normaliseScenarios(simRes.scenarios, totalUsers);
        // Seed the simulation entry so subsequent store reads find it,
        // then immediately stamp the API result via `resimulate` to set
        // the cumulative payload. `ensureProject` is a no-op if the
        // entry already exists; `resimulate` overwrites scenarios + sets
        // lastRunAt. Together they create a "freshly run" entry.
        ensureSimulation(project.id, scenarios);
        replaceScenarios(project.id, scenarios);
        resimulate(project.id, undefined, {
          successRate: simRes.successRate,
          distribution: simRes.distribution,
          summary: simRes.summary,
          perScenario: simRes.insights.perScenario,
          recommendations: simRes.insights.recommendations,
        });

        reset();
        navigate({ to: "/projects/$id", params: { id: project.id } });
      });

    return () => {
      cancelled = true;
      timers.forEach(window.clearTimeout);
    };
  }, [
    attempt,
    context,
    files,
    wizardConfig,
    createProject,
    ensureWorkspaceContext,
    ensureProjectConfig,
    ensureSimulation,
    replaceScenarios,
    resimulate,
    navigate,
    reset,
    setScenarioDefinitions,
    setLastSimulationMs,
  ]);

  return (
    <WizardLayout currentStep={2} hideFooter>
      <div className="flex flex-col items-center gap-[var(--space-8)] py-[var(--space-8)] text-center">
        {error ? (
          <>
            <span
              aria-hidden="true"
              className="grid h-16 w-16 place-items-center rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--color-status-error,#dc2626)_12%,_transparent)] text-[var(--color-status-error,#dc2626)]"
            >
              <AlertCircle size={28} strokeWidth={1.5} />
            </span>
            <div className="flex flex-col gap-[var(--space-2)]">
              <h1 className="font-display text-[var(--text-3xl)] leading-tight text-[var(--site-fg)]">
                Simulation failed
              </h1>
              <p className="max-w-[480px] text-[var(--text-base)] text-[var(--site-fg-muted)]">
                {error}
              </p>
            </div>
            <div className="flex gap-[var(--space-3)]">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-[var(--radius-md)] border border-[var(--site-border)] bg-transparent px-[var(--space-4)] py-[var(--space-2)] text-[var(--text-base)] text-[var(--site-fg)] hover:bg-[var(--site-bg-muted)]"
              >
                Back to setup
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="rounded-[var(--radius-md)] bg-[var(--color-action-primary)] px-[var(--space-4)] py-[var(--space-2)] text-[var(--text-base)] text-[var(--color-action-primary-fg,#fff)]"
              >
                Try again
              </button>
            </div>
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className="grid h-16 w-16 place-items-center rounded-[var(--radius-full)] bg-[color-mix(in_oklab,_var(--color-action-primary)_12%,_transparent)] text-[var(--color-action-primary)]"
            >
              <Sparkles size={28} strokeWidth={1.5} />
            </span>
            <div className="flex flex-col gap-[var(--space-2)]">
              <h1 className="font-display text-[var(--text-3xl)] leading-tight text-[var(--site-fg)]">
                Running your simulation
              </h1>
              <p
                className="text-[var(--text-base)] text-[var(--site-fg-muted)]"
                aria-live="polite"
              >
                {LOADING_COPY[
                  Math.min(
                    LOADING_COPY.length - 1,
                    Math.floor((progress / 100) * LOADING_COPY.length)
                  )
                ]}
              </p>
            </div>
            <div className="flex w-full max-w-[480px] flex-col gap-[var(--space-2)]">
              <div
                role="progressbar"
                aria-label="Simulation progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="relative h-[8px] w-full overflow-hidden rounded-[var(--radius-pill)] bg-[var(--site-bg-muted)]"
              >
                <div
                  className="h-full rounded-[var(--radius-pill)] bg-[var(--color-action-primary)] transition-[width] duration-200 ease-out"
                  style={{ inlineSize: `${progress}%` }}
                />
              </div>
              <div className="flex justify-end">
                <span className="font-mono text-[var(--text-xs)] tabular-nums text-[var(--site-fg-muted)]">
                  {progress}%
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </WizardLayout>
  );
});
