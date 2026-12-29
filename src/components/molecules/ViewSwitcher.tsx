import { Icon, IconName } from '../atoms/Icon';

export interface ViewOption {
  id: string;
  label: string;
  icon: IconName;
}

interface ViewSwitcherProps {
  options: ViewOption[];
  value: string;
  onChange: (id: string) => void;
}

export function ViewSwitcher({ options, value, onChange }: ViewSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Pilih tampilan"
      className="inline-flex items-center"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.label}
            aria-label={opt.label}
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={[
              '-ml-px inline-flex h-[30px] w-[32px] items-center justify-center border transition-colors cursor-pointer first:ml-0 first:rounded-l-[var(--radius-control)] last:rounded-r-[var(--radius-control)]',
              active
                ? 'z-10 border-primary bg-primary-container text-on-primary-container'
                : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-[var(--state-surface-hover)] hover:text-on-surface',
            ].join(' ')}
          >
            <Icon name={opt.icon} size={16} />
          </button>
        );
      })}
    </div>
  );
}
