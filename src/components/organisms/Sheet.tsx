import { ReactNode } from 'react';

interface SheetProps {
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Sheet({
  headerLeft,
  headerRight,
  banner,
  children,
  className = '',
}: SheetProps) {
  return (
    <div
      className={[
        'overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface',
        className,
      ].join(' ')}
    >
      {headerLeft || headerRight ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-2">
          <div className="flex flex-wrap items-center gap-1.5">{headerLeft}</div>
          <div className="flex items-center">{headerRight}</div>
        </div>
      ) : null}
      {banner ? <div className="border-b border-outline-variant">{banner}</div> : null}
      <div className="p-4">{children}</div>
    </div>
  );
}
