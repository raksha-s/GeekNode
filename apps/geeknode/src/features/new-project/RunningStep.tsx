import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { StepperText } from "@/components/molecules/StepperText/StepperText";
import { useWizardStore } from "@/stores/wizard";
import { useProjectsStore } from "@/stores/projects";
import {
  flattenWizardFiles,
  useWorkspaceContextStore,
} from "@/stores/workspaceContext";
import { useProjectConfigStore } from "@/stores/projectConfig";
import { analyzeBrief } from "@/lib/api/client";
import { WizardLayout } from "./WizardLayout";

const RUN_STEPS = [
  { title: "Analyzing UI", description: "Reading screens and extracting intents" },
  { title: "Mapping intent", description: "Modelling how users approach the flow" },
  { title: "Simulating behavior", description: "Running scenarios across personas" },
];

const STEP_DURATION_MS = 1100;

/**
 * Heuristic project-name extractor.
 *
 * Phase-7-compatible stub for what Phase 8 will hand off to /api/analyze.
 * Tries to assemble a "{ProperName} {Domain} {Type}" title:
 *   - ProperName: a capitalized non-sentence-start token, or the token
 *     immediately after "named" / "called".
 *   - Type: the first product noun encountered (chatbot, app, dashboard,
 *     website, tool, platform, agent, assistant, game, store).
 *   - Domain: a known industry tag (e-commerce, healthcare, fintech,
 *     education, finance, retail, travel, real estate, social, crypto).
 *
 * Falls back to the original first-six-words behaviour for inputs that
 * don't match any of those signals.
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

  // 1. Proper name from "named X" / "called X"
  let properName = "";
  const namedMatch = trimmed.match(/\b(?:named|called)\s+([A-Z][a-zA-Z]+)/);
  if (namedMatch) properName = namedMatch[1];

  // 2. Fallback: first capitalized token that isn't the sentence start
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

  // 3. Type
  const lower = trimmed.toLowerCase();
  const type = TYPES.find((t) => new RegExp(`\\b${t}\\b`).test(lower)) ?? "";

  // 4. Domain
  let domain = "";
  for (const [re, label] of DOMAINS) {
    if (re.test(trimmed)) {
      domain = label;
      break;
    }
  }

  const parts = [properName, domain, type ? cap(type) : ""].filter(Boolean);
  if (parts.length >= 2) return parts.join(" ");

  // Fallback: first six words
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
  const renameProject = useProjectsStore((s) => s.renameProject);
  const ensureWorkspaceContext = useWorkspaceContextStore((s) => s.ensureProject);
  const setScenarioDefinitions = useWorkspaceContextStore(
    (s) => s.setScenarioDefinitions
  );
  const ensureProjectConfig = useProjectConfigStore((s) => s.ensureProject);

  const [stepIdx, setStepIdx] = useState(0);
  const navigatedRef = useRef(false);

  useEffect(() => {
    if (navigatedRef.current) return;
    const timers: number[] = [];
    for (let i = 1; i < RUN_STEPS.length; i++) {
      timers.push(window.setTimeout(() => setStepIdx(i), i * STEP_DURATION_MS));
    }
    timers.push(
      window.setTimeout(() => {
        if (navigatedRef.current) return;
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

        // Phase 8: upgrade the heuristic name with the model's read of the
        // brief once /api/analyze responds. Fire-and-forget — heuristic
        // already gave us an instant title to render.
        if (context.trim()) {
          analyzeBrief({ brief: context })
            .then(({ projectName, scenarioDefinitions }) => {
              if (projectName) renameProject(project.id, projectName);
              if (scenarioDefinitions) {
                setScenarioDefinitions(project.id, scenarioDefinitions);
              }
            })
            .catch(() => {
              /* offline / no edge runtime — keep the heuristic name */
            });
        }
      }, RUN_STEPS.length * STEP_DURATION_MS)
    );
    return () => timers.forEach(window.clearTimeout);
  }, [
    context,
    files,
    wizardConfig,
    createProject,
    renameProject,
    ensureWorkspaceContext,
    ensureProjectConfig,
    navigate,
    reset,
    setScenarioDefinitions,
  ]);

  return (
    <WizardLayout currentStep={2} hideFooter>
      <div className="flex flex-col items-center gap-[var(--space-8)] py-[var(--space-8)] text-center">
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
          <p className="text-[var(--text-base)] text-[var(--site-fg-muted)]">
            Hang tight — this usually takes a few seconds.
          </p>
        </div>
        <div className="w-full max-w-[480px]" aria-live="polite">
          <StepperText steps={RUN_STEPS} currentStep={stepIdx} orientation="vertical" card />
        </div>
      </div>
    </WizardLayout>
  );
});
