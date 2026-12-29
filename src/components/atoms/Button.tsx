import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  size?: 'sm' | 'md';
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary border border-primary hover:bg-[var(--state-primary-hover)] active:bg-[var(--state-primary-active)]',
  secondary:
    'bg-surface text-on-surface border border-outline-variant hover:bg-[var(--state-surface-hover)] active:bg-[var(--state-surface-active)]',
  ghost:
    'bg-transparent text-on-surface-variant border border-transparent hover:bg-[var(--state-surface-hover)] hover:text-on-surface active:bg-[var(--state-surface-active)]',
  danger:
    'bg-error text-on-primary border border-error hover:bg-[var(--state-danger-hover)] active:bg-[var(--state-danger-active)]',
};

export function Button({
  variant = 'secondary',
  icon,
  loading = false,
  size = 'md',
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const heightClass = size === 'sm' ? 'h-[28px] px-2.5 text-[12px]' : 'h-[32px] px-3 text-[13px]';
  const primaryMinTouch = variant === 'primary' && size === 'md' ? 'min-w-[40px]' : '';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] font-medium leading-none whitespace-nowrap transition-colors cursor-pointer select-none',
        heightClass,
        primaryMinTouch,
        VARIANT_CLASSES[variant],
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? (
        <Icon name="loader" size={16} className="animate-spin" />
      ) : icon ? (
        <Icon name={icon} size={16} />
      ) : null}
      {children}
    </button>
  );
}
