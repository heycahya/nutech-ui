interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse rounded-[var(--radius-control)] bg-surface-container-high',
        className,
      ].join(' ')}
    />
  );
}
