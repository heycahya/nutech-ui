import { Button } from '../atoms/Button';
import { Icon, IconName } from '../atoms/Icon';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'search',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 px-4 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-outline-variant bg-surface-container-low text-on-surface-variant">
        <Icon name={icon} size={20} />
      </div>
      <div className="text-[14px] font-semibold text-on-surface">{title}</div>
      <p className="max-w-sm text-[13px] text-on-surface-variant">{description}</p>
      {actionLabel && onAction ? (
        <Button variant="secondary" icon="refresh" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
