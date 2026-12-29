import { InputHTMLAttributes } from 'react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export function Checkbox({ label, className = '', ...rest }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      className={[
        'h-3.5 w-3.5 rounded-[var(--radius-control)] border border-outline accent-primary cursor-pointer align-middle',
        className,
      ].join(' ')}
      {...rest}
    />
  );
}
