interface StatusbarChevronProps {
  steps: string[];
  currentStep: string;
  exceptionStep?: boolean;
}

export function StatusbarChevron({
  steps,
  currentStep,
  exceptionStep = false,
}: StatusbarChevronProps) {
  const currentIdx = Math.max(0, steps.indexOf(currentStep));

  return (
    <ol aria-label="Tahap dokumen" className="inline-flex items-center">
      {steps.map((step, idx) => {
        const isActive = idx === currentIdx;
        const isDone = idx < currentIdx;
        const stateClass = isActive
          ? exceptionStep
            ? 'chevron-step--exception'
            : 'chevron-step--active'
          : isDone
            ? 'chevron-step--done'
            : '';

        return (
          <li
            key={step}
            aria-current={isActive ? 'step' : undefined}
            className={['chevron-step', stateClass].join(' ')}
          >
            {step}
          </li>
        );
      })}
    </ol>
  );
}
