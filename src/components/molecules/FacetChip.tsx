import { Icon } from '../atoms/Icon';

interface FacetChipProps {
  category?: string;
  label: string;
  onRemove?: () => void;
}

export function FacetChip({ category, label, onRemove }: FacetChipProps) {
  return (
    <span className="inline-flex h-[24px] items-center overflow-hidden rounded-[var(--radius-control)] border border-primary/25 bg-surface-container-low text-[12px] leading-[16px]">
      <span className="inline-flex h-full items-center gap-1 bg-primary px-1.5 text-on-primary">
        <Icon name="filter" size={16} />
        {category ? <span className="font-medium">{category}</span> : null}
      </span>
      <span className="px-2 font-medium text-on-surface whitespace-nowrap">{label}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus filter ${label}`}
          className="inline-flex h-full items-center px-1 text-on-surface-variant hover:bg-[var(--state-surface-hover)] hover:text-on-surface cursor-pointer"
        >
          <Icon name="x" size={16} />
        </button>
      ) : null}
    </span>
  );
}
