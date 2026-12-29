import { ReactNode } from 'react';
import { Icon } from '../atoms/Icon';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface ControlPanelProps {
  breadcrumbs: BreadcrumbItem[];
  subtitle?: string;
  leadingActions?: ReactNode;
  center?: ReactNode;
  trailing?: ReactNode;
}

export function ControlPanel({
  breadcrumbs,
  subtitle,
  leadingActions,
  center,
  trailing,
}: ControlPanelProps) {
  return (
    <section
      aria-label="Panel kontrol"
      className="flex min-h-[52px] w-full flex-wrap items-center justify-between gap-3 border-b border-outline-variant bg-surface px-4 py-2"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {leadingActions ? (
          <div className="flex items-center gap-1.5">{leadingActions}</div>
        ) : null}

        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] leading-[18px]">
            {breadcrumbs.map((item, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1 min-w-0">
                  {idx > 0 ? (
                    <Icon name="chevronRight" size={16} className="text-on-surface-variant/70 shrink-0" />
                  ) : null}
                  {item.onClick && !isLast ? (
                    <button
                      type="button"
                      onClick={item.onClick}
                      className="erp-link-breadcrumb truncate text-[13px] font-medium"
                    >
                      {item.label}
                    </button>
                  ) : (
                    <span
                      className={[
                        'truncate',
                        isLast ? 'font-semibold text-on-surface' : 'text-on-surface-variant',
                      ].join(' ')}
                    >
                      {item.label}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
          {subtitle ? (
            <div className="doc-mono truncate text-[12px] leading-[16px] text-on-surface-variant">
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>

      {center ? (
        <div className="flex flex-1 items-center justify-center min-w-[260px]">
          {center}
        </div>
      ) : null}

      {trailing ? (
        <div className="flex items-center gap-2 shrink-0">{trailing}</div>
      ) : null}
    </section>
  );
}
