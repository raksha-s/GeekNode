import { memo, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { StepperText } from "@/components/molecules/StepperText/StepperText";
import { Button } from "@/components/atoms/Button/Button";
import { IconButton } from "@/components/atoms/IconButton/IconButton";

export type WizardStepIndex = 0 | 1 | 2;

export interface WizardLayoutProps {
  currentStep: WizardStepIndex;
  children: ReactNode;
  /** Back button — omitted on step 0 */
  onBack?: () => void;
  /** Continue / Run button — omitted on the terminal step where it's not needed */
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  /** Hide the footer entirely (e.g. Running step). */
  hideFooter?: boolean;
}

const STEPS = [
  { title: "Project Details" },
  { title: "Customization" },
  { title: "Create" },
];

export const WizardLayout = memo(function WizardLayout({
  currentStep,
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  hideFooter,
}: WizardLayoutProps) {
  const navigate = useNavigate();
  return (
    <div className="gn-page-bg flex min-h-[calc(100vh-4rem)] flex-col gap-[var(--space-8)] bg-[var(--site-bg)] px-[var(--space-6)] py-[var(--space-8)] md:px-[var(--space-10)]">
      <header className="flex items-center justify-between gap-[var(--space-4)]">
        <p className="text-[var(--text-xs)] uppercase tracking-[0.18em] text-[var(--site-fg-muted)]">
          New project
        </p>
        <IconButton
          icon={<X size={18} strokeWidth={1.75} />}
          label="Cancel and return to dashboard"
          variant="ghost"
          onClick={() => navigate({ to: "/" })}
        />
      </header>

      <div className="mx-auto w-full max-w-[720px]">
        <StepperText steps={STEPS} currentStep={currentStep} card={false} />
      </div>

      <main className="mx-auto w-full max-w-[720px] flex-1">{children}</main>

      {hideFooter ? null : (
        <footer className="mx-auto flex w-full max-w-[720px] items-center justify-between gap-[var(--space-4)]">
          {onBack ? (
            <Button variant="ghost" leftIcon={<ArrowLeft size={16} />} onClick={onBack}>
              Back
            </Button>
          ) : (
            <span aria-hidden="true" />
          )}
          {onNext ? (
            <Button
              variant="primary"
              rightIcon={<ArrowRight size={16} />}
              disabled={nextDisabled}
              onClick={onNext}
            >
              {nextLabel}
            </Button>
          ) : null}
        </footer>
      )}
    </div>
  );
});
