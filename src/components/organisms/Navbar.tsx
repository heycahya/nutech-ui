import { RouteId } from '../../types/erp';
import { Icon, IconName } from '../atoms/Icon';

interface NavItem {
  id: RouteId;
  label: string;
  icon: IconName;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'sales-orders', label: 'Sales Order', icon: 'shoppingCart' },
  { id: 'sales-order-form', label: 'Buat SO', icon: 'fileText' },
  { id: 'surat-jalan-detail', label: 'Surat Jalan', icon: 'truck' },
  { id: 'production-report', label: 'Produksi', icon: 'factory' },
];

const ROLE_BY_ROUTE: Record<RouteId, { name: string; role: string }> = {
  dashboard: { name: 'Rendra Saputra', role: 'management (read-only)' },
  'sales-orders': { name: 'Nadia Kusuma', role: 'marketing' },
  'sales-order-form': { name: 'Nadia Kusuma', role: 'marketing' },
  'surat-jalan-detail': { name: 'Wahyu Nugroho', role: 'admin_operasional' },
  'production-report': { name: 'Wahyu Nugroho', role: 'admin_operasional' },
};

interface NavbarProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  exceptionCount: number;
  overdueCount: number;
}

export function Navbar({
  activeRoute,
  onNavigate,
  exceptionCount,
  overdueCount,
}: NavbarProps) {
  const userInfo = ROLE_BY_ROUTE[activeRoute];

  return (
    <header className="sticky top-0 z-30 flex h-[44px] w-full items-center justify-between border-b border-outline-variant bg-surface px-4">
      <div className="flex min-w-0 items-center gap-5">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-2 text-on-surface cursor-pointer shrink-0"
          aria-label="Beranda Nutech ERP"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] bg-primary text-on-primary">
            <Icon name="package" size={16} />
          </span>
          <span className="text-[14px] font-semibold tracking-tight text-on-surface">
            Nutech ERP
          </span>
        </button>

        <nav aria-label="Modul utama" className="flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = item.id === activeRoute;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={[
                  'relative inline-flex h-[44px] items-center gap-1.5 px-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer',
                  active
                    ? 'text-primary font-semibold after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[2px] after:bg-primary'
                    : 'text-on-surface-variant hover:bg-[var(--state-surface-hover)] hover:text-on-surface',
                ].join(' ')}
              >
                <Icon name={item.icon} size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {exceptionCount > 0 ? (
          <button
            type="button"
            onClick={() => onNavigate('surat-jalan-detail')}
            className="inline-flex items-center gap-1 rounded-[var(--radius-badge)] border border-error/25 bg-error-container px-2 py-0.5 text-[12px] font-medium text-error tabular-nums cursor-pointer hover:bg-error-container/80"
            title="Ada Surat Jalan berstatus Exception"
          >
            <Icon name="alertCircle" size={16} />
            <span>{exceptionCount} Exception</span>
          </button>
        ) : null}

        {overdueCount > 0 ? (
          <button
            type="button"
            onClick={() => onNavigate('sales-orders')}
            className="inline-flex items-center gap-1 rounded-[var(--radius-badge)] border border-status-overdue/25 bg-status-overdue-container px-2 py-0.5 text-[12px] font-medium text-status-overdue tabular-nums cursor-pointer hover:bg-status-overdue-container/80"
            title="Ada invoice melewati jatuh tempo"
          >
            <Icon name="clock" size={16} />
            <span>{overdueCount} Overdue</span>
          </button>
        ) : null}

        <div className="h-4 w-px bg-outline-variant" />

        <div className="hidden items-center gap-2 text-[12px] md:flex">
          <span className="text-on-surface-variant">PT Nutech Pundi Arta</span>
          <span className="h-3.5 w-px bg-outline-variant" />
          <span className="inline-flex items-center gap-1.5 text-on-surface">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] bg-primary-container text-on-primary-container">
              <Icon name="user" size={16} />
            </span>
            <span className="flex flex-col leading-[14px]">
              <span className="font-medium text-on-surface">{userInfo.name}</span>
              <span className="font-mono text-[11px] text-on-surface-variant">
                {userInfo.role}
              </span>
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
