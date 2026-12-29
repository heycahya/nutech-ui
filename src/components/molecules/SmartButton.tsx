import { Icon, IconName } from '../atoms/Icon';

interface SmartButtonProps {
  icon: IconName;
  label: string;
  value: string | number;
  tone?: 'default' | 'exception';
  onClick?: () => void;
}

export function SmartButton({
  icon,
  label,
  value,
  tone = 'default',
  onClick,
}: SmartButtonProps) {
  const isException = tone === 'exception';

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'inline-flex h-[42px] min-w-[118px] items-center gap-2 border px-2.5 text-left transition-colors cursor-pointer first:rounded-l-[var(--radius-control)] last:rounded-r-[var(--radius-control)] -ml-px first:ml-0',
        isException
          ? 'border-error/40 bg-error-container/60 text-on-error-container hover:bg-error-container'
          : 'border-outline-variant bg-surface text-on-surface hover:bg-[var(--state-primary-tint-hover)] active:bg-[var(--state-primary-tint-active)]',
      ].join(' ')}
    >
      <Icon
        name={icon}
        size={20}
        className={isException ? 'text-error shrink-0' : 'text-primary shrink-0'}
      />
      <div className="min-w-0 leading-tight">
        <div className="tabular-nums text-[13px] font-semibold leading-[16px]">
          {value}
        </div>
        <div
          className={[
            'truncate text-[12px] leading-[14px]',
            isException ? 'text-on-error-container' : 'text-on-surface-variant',
          ].join(' ')}
        >
          {label}
        </div>
      </div>
    </button>
  );
}
