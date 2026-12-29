import { ReactNode } from 'react';
import { Icon } from '../atoms/Icon';

interface LabeledFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  locked?: boolean;
  children: ReactNode;
  className?: string;
}

export function LabeledField({
  label,
  required = false,
  error,
  hint,
  locked = false,
  children,
  className = '',
}: LabeledFieldProps) {
  return (
    <div
      className={[
        'grid grid-cols-[150px_minmax(0,1fr)] items-start gap-3 py-1',
        className,
      ].join(' ')}
    >
      <div className="flex items-center gap-1 pt-1.5 text-[12px] font-medium leading-[16px] text-on-surface-variant">
        <span>{label}</span>
        {required ? <span className="text-error">*</span> : null}
        {locked ? (
          <Icon name="lock" size={16} className="text-on-surface-variant/70" />
        ) : null}
      </div>
      <div className="min-w-0">
        {children}
        {error ? (
          <p className="mt-1 flex items-center gap-1 text-[12px] leading-[16px] text-error">
            <Icon name="alertCircle" size={16} />
            <span>{error}</span>
          </p>
        ) : hint ? (
          <p className="mt-1 text-[12px] leading-[16px] text-on-surface-variant">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
