import { ReactNode } from 'react';

export interface NotebookTabItem {
  id: string;
  label: string;
  count?: number;
}

interface NotebookTabsProps {
  tabs: NotebookTabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  children: ReactNode;
}

export function NotebookTabs({
  tabs,
  activeTab,
  onChange,
  children,
}: NotebookTabsProps) {
  return (
    <div className="mt-4">
      <div
        role="tablist"
        aria-label="Bagian dokumen"
        className="flex items-end border-b border-outline-variant"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={[
                '-mb-px inline-flex h-[34px] items-center gap-1.5 rounded-t-[var(--radius-control)] border px-3.5 text-[13px] transition-colors cursor-pointer whitespace-nowrap',
                active
                  ? 'border-outline-variant border-b-surface bg-surface font-semibold text-on-surface border-t-2 border-t-primary'
                  : 'border-transparent bg-transparent font-medium text-on-surface-variant hover:bg-[var(--state-surface-hover)] hover:text-on-surface',
              ].join(' ')}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' ? (
                <span className="tabular-nums rounded-[var(--radius-control)] bg-surface-container px-1.5 py-0 text-[11px] text-on-surface-variant">
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-3">
        {children}
      </div>
    </div>
  );
}
