import { Icon } from '../atoms/Icon';

interface PagerProps {
  from: number;
  to: number;
  total: number;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
}

export function Pager({
  from,
  to,
  total,
  onPrev,
  onNext,
  canPrev = false,
  canNext = false,
}: PagerProps) {
  return (
    <div className="inline-flex items-center gap-2 text-[13px] text-on-surface-variant whitespace-nowrap">
      <span className="tabular-nums">
        <strong className="font-semibold text-on-surface">
          {total === 0 ? 0 : from}–{to}
        </strong>{' '}
        / {total}
      </span>
      <div className="inline-flex items-center">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-l-[var(--radius-control)] border border-outline-variant bg-surface text-on-surface hover:bg-[var(--state-surface-hover)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Icon name="chevronLeft" size={16} />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Halaman berikutnya"
          className="-ml-px inline-flex h-[30px] w-[30px] items-center justify-center rounded-r-[var(--radius-control)] border border-outline-variant bg-surface text-on-surface hover:bg-[var(--state-surface-hover)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </div>
  );
}
