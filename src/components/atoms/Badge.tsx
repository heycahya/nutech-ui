import { BadgeTone } from '../../types/erp';

interface BadgeProps {
  tone: BadgeTone;
  label: string;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  draft: 'bg-status-draft-container text-status-draft border border-status-draft/20',
  process: 'bg-status-process-container text-status-process border border-status-process/20',
  waiting: 'bg-status-waiting-container text-status-waiting border border-status-waiting/20',
  matched: 'bg-status-matched-container text-status-matched border border-status-matched/20',
  exception:
    'bg-status-exception-container text-status-exception border border-status-exception/25',
  overdue: 'bg-status-overdue-container text-status-overdue border border-status-overdue/25',
};

export function Badge({ tone, label, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-[var(--radius-badge)] px-1.5 py-[1px] text-[11px] font-medium leading-[16px] whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      ].join(' ')}
    >
      {label}
    </span>
  );
}
