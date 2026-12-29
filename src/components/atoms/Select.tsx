import { SelectHTMLAttributes } from 'react';
import { Icon } from './Icon';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
  compact?: boolean;
}

export function Select({
  hasError = false,
  compact = false,
  className = '',
  disabled,
  children,
  ...rest
}: SelectProps) {
  return (
    <div className="relative w-full">
      <select
        disabled={disabled}
        aria-invalid={hasError || undefined}
        className={[
          'w-full appearance-none rounded-[var(--radius-control)] border pr-7 text-on-surface transition-colors cursor-pointer',
          compact ? 'h-[26px] px-2 text-[13px]' : 'h-[32px] px-2.5 text-[13px]',
          hasError
            ? 'border-error bg-error-container/30 focus-visible:outline-error'
            : 'border-outline-variant bg-surface hover:border-outline focus:border-primary',
          disabled ? 'bg-surface-container text-on-surface-variant cursor-not-allowed opacity-75' : '',
          className,
        ].join(' ')}
        {...rest}
      >
        {children}
      </select>
      <Icon
        name="chevronDown"
        size={16}
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant"
      />
    </div>
  );
}
