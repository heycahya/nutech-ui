import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  mono?: boolean;
  tabular?: boolean;
  compact?: boolean;
}

export function Input({
  hasError = false,
  mono = false,
  tabular = false,
  compact = false,
  className = '',
  disabled,
  readOnly,
  ...rest
}: InputProps) {
  return (
    <input
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={hasError || undefined}
      className={[
        'w-full rounded-[var(--radius-control)] border text-on-surface transition-colors',
        compact ? 'h-[26px] px-2 text-[13px]' : 'h-[32px] px-2.5 text-[13px]',
        mono ? 'font-mono' : '',
        tabular ? 'tabular-nums' : '',
        hasError
          ? 'border-error bg-error-container/30 focus-visible:outline-error'
          : 'border-outline-variant bg-surface hover:border-outline focus:border-primary',
        disabled
          ? 'bg-surface-container text-on-surface-variant cursor-not-allowed opacity-75'
          : readOnly
            ? 'bg-surface-container-low text-on-surface-variant'
            : '',
        'placeholder:text-on-surface-variant/70',
        className,
      ].join(' ')}
      {...rest}
    />
  );
}
