import { memo, useCallback, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Textarea } from "@/components/atoms/Textarea/Textarea";
import { Input } from "@/components/atoms/Input/Input";
import { FileUploadDropzone } from "@/components/molecules/FileUploadDropzone/FileUploadDropzone";
import { useWizardStore } from "@/stores/wizard";
import { contextSchema } from "./schema";
import { WizardLayout } from "./WizardLayout";

export const ContextStep = memo(function ContextStep() {
  const navigate = useNavigate();

  const initialContext = useWizardStore.getState().context;
  const initialFigma = useWizardStore.getState().figmaUrl;
  const files = useWizardStore((s) => s.files);
  const setContext = useWizardStore((s) => s.setContext);
  const setFigmaUrl = useWizardStore((s) => s.setFigmaUrl);
  const addFiles = useWizardStore((s) => s.addFiles);
  const removeFile = useWizardStore((s) => s.removeFile);
  const removeScreen = useWizardStore((s) => s.removeScreen);
  const reorderScreens = useWizardStore((s) => s.reorderScreens);

  const [contextValue, setContextValue] = useState(initialContext);
  const [figmaValue, setFigmaValue] = useState(initialFigma);
  const [submitted, setSubmitted] = useState(false);

  const trimmedLen = contextValue.trim().length;
  const hasFiles = files.length > 0;

  const parsed = contextSchema.safeParse({ context: contextValue, figmaUrl: figmaValue });
  const contextError = !parsed.success
    ? parsed.error.issues.find((i) => i.path[0] === "context")?.message
    : undefined;
  const figmaError = !parsed.success
    ? parsed.error.issues.find((i) => i.path[0] === "figmaUrl")?.message
    : undefined;

  const canContinue = parsed.success && hasFiles;

  const onNext = useCallback(() => {
    setSubmitted(true);
    if (!canContinue) return;
    setContext(contextValue);
    setFigmaUrl(figmaValue);
    navigate({ to: "/new/config" });
  }, [canContinue, contextValue, figmaValue, setContext, setFigmaUrl, navigate]);

  return (
    <WizardLayout currentStep={0} onNext={onNext} nextDisabled={!canContinue}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onNext();
        }}
        className="flex flex-col gap-[var(--space-8)] rounded-[var(--radius-lg)] border border-[var(--site-border)] bg-[var(--site-surface)] p-[var(--space-8)] shadow-[var(--shadow-md)] md:p-[var(--space-10)]"
        noValidate
      >
        <div className="flex flex-col gap-[var(--space-1)]">
          <h1 className="font-display text-[2rem] leading-[1.15] tracking-tight text-[var(--site-fg)] md:text-[2.25rem]">
            Project Details
          </h1>
        </div>

        {/* Reference screens come FIRST — the uploaded design is the primary
         *  signal for the simulation; the written context just supports it. */}
        <div className="flex flex-col gap-[var(--space-2)]">
          <span className="text-[var(--text-sm)] font-medium text-[var(--site-fg)]">
            Reference screens <span className="text-[var(--site-fg-muted)]">(primary)</span>
          </span>
          <FileUploadDropzone
            files={files}
            onFilesAdded={addFiles}
            onRemoveFile={removeFile}
            onRemoveScreen={removeScreen}
            onReorderScreens={reorderScreens}
            helperText={
              hasFiles
                ? "Drag PDF pages to reorder. Alt+Arrow works when focused."
                : "Upload your design — this is the main input for the simulation."
            }
            error={submitted && !hasFiles}
          />
        </div>

        <div className="flex flex-col gap-[var(--space-2)]">
          <label
            htmlFor="wizard-context"
            className="text-[var(--text-sm)] font-medium text-[var(--site-fg)]"
          >
            Project context <span className="text-[var(--site-fg-muted)]">(supporting)</span>
          </label>
          <Textarea
            id="wizard-context"
            placeholder="I'm designing an onboarding flow for a new fintech app. I want to see where users drop off…"
            rows={5}
            maxLength={1500}
            value={contextValue}
            onChange={(e) => setContextValue(e.target.value.slice(0, 1500))}
            aria-invalid={Boolean(submitted && contextError)}
            aria-describedby="wizard-context-hint"
          />
          <div
            id="wizard-context-hint"
            className="flex items-center justify-between gap-[var(--space-3)]"
          >
            <p
              className={[
                "text-[13px]",
                submitted && contextError
                  ? "text-[var(--color-status-error)]"
                  : "text-[var(--site-fg-muted)]",
              ].join(" ")}
            >
              20 characters min.
            </p>
            <p className="text-[13px] tabular-nums text-[var(--site-fg-muted)]">
              {contextValue.length} / 1500
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-[var(--space-2)]">
          <label
            htmlFor="wizard-figma"
            className="text-[var(--text-sm)] font-medium text-[var(--site-fg)]"
          >
            Figma link <span className="text-[var(--site-fg-muted)]">(optional)</span>
          </label>
          <Input
            id="wizard-figma"
            type="url"
            placeholder="https://www.figma.com/design/…"
            value={figmaValue}
            onChange={(e) => setFigmaValue(e.target.value)}
            aria-invalid={Boolean(submitted && figmaError)}
            aria-describedby="wizard-figma-hint"
          />
          <p
            id="wizard-figma-hint"
            className={[
              "text-[13px]",
              submitted && figmaError
                ? "text-[var(--color-status-error)]"
                : "text-[var(--site-fg-muted)]",
            ].join(" ")}
          >
            {submitted && figmaError
              ? figmaError
              : figmaValue
                ? "We'll read public frames from this file."
                : "Paste a public Figma URL to pull frame context."}
          </p>
        </div>
      </form>
    </WizardLayout>
  );
});
