import { useMemo, useState } from 'react';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { Icon } from '../components/atoms/Icon';
import { FacetChip } from '../components/molecules/FacetChip';
import { Pager } from '../components/molecules/Pager';
import { ViewSwitcher } from '../components/molecules/ViewSwitcher';
import { ControlPanel } from '../components/organisms/ControlPanel';
import { DataTable, DataTableColumn, SortState } from '../components/organisms/DataTable';
import { useErpStore } from '../context/ErpStoreContext';
import {
  BadgeTone,
  BillingStatus,
  DeliveryStatus,
  ProductionStatus,
  SalesOrder,
} from '../types/erp';
import { formatCurrency, formatDate, formatNumber, getSoTotal } from '../utils/format';

function productionTone(s: ProductionStatus): BadgeTone {
  if (s === 'Selesai') return 'matched';
  if (s === 'Siap FG') return 'process';
  if (s === 'Produksi') return 'waiting';
  return 'draft';
}

function deliveryTone(s: DeliveryStatus): BadgeTone {
  if (s === 'Terkirim') return 'matched';
  if (s === 'Parsial') return 'process';
  if (s === 'Exception') return 'exception';
  return 'draft';
}

function billingTone(s: BillingStatus): BadgeTone {
  if (s === 'Lunas') return 'matched';
  if (s === 'Sebagian') return 'process';
  if (s === 'Terblokir') return 'exception';
  if (s === 'Overdue') return 'overdue';
  return 'draft';
}

type StatusFacet = 'all' | 'urgent' | 'attention';

export function SalesOrderListPage() {
  const { salesOrders, suratJalanList, getCustomer, navigate, showToast } = useErpStore();

  const [search, setSearch] = useState('');
  const [facet, setFacet] = useState<StatusFacet>('all');
  const [periodFacet, setPeriodFacet] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [sort, setSort] = useState<SortState>({ key: 'orderDate', dir: 'desc' });
  const [viewMode, setViewMode] = useState('list');
  const [loading, setLoading] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = salesOrders.filter((so) => {
      if (periodFacet && !so.orderDate.startsWith('2026-12') && !so.orderDate.startsWith('2026-11')) {
        return false;
      }
      if (facet === 'urgent' && so.type !== 'Urgent') return false;
      if (
        facet === 'attention' &&
        so.deliveryStatus !== 'Exception' &&
        so.billingStatus !== 'Overdue' &&
        so.billingStatus !== 'Terblokir'
      ) {
        return false;
      }
      if (!q) return true;
      const custName = getCustomer(so.customerId)?.name.toLowerCase() ?? '';
      return (
        so.number.toLowerCase().includes(q) ||
        so.customerPoNumber.toLowerCase().includes(q) ||
        custName.includes(q)
      );
    });

    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sort.key === 'number') cmp = a.number.localeCompare(b.number);
      else if (sort.key === 'orderDate') cmp = a.orderDate.localeCompare(b.orderDate);
      else if (sort.key === 'needDate') cmp = a.needDate.localeCompare(b.needDate);
      else if (sort.key === 'total') cmp = getSoTotal(a.lines) - getSoTotal(b.lines);
      else if (sort.key === 'customer') {
        const na = getCustomer(a.customerId)?.name ?? '';
        const nb = getCustomer(b.customerId)?.name ?? '';
        cmp = na.localeCompare(nb);
      }
      return sort.dir === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [salesOrders, search, facet, periodFacet, sort, getCustomer]);

  const totalQtyOrder = filtered.reduce(
    (sum, so) => sum + so.lines.reduce((ls, l) => ls + l.qtyOrder, 0),
    0,
  );
  const totalQtyDelivered = filtered.reduce(
    (sum, so) => sum + so.lines.reduce((ls, l) => ls + l.qtyDelivered, 0),
    0,
  );
  const totalValue = filtered.reduce((sum, so) => sum + getSoTotal(so.lines), 0);

  const handleSort = (key: string) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    );
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (filtered.every((r) => selectedIds.has(r.id))) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((r) => r.id)));
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setFacet('all');
    setPeriodFacet(true);
  };

  const simulateReload = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 650);
  };

  const handleOpenRow = (so: SalesOrder) => {
    const linkedSj = suratJalanList.find((sj) => sj.soId === so.id);
    if (linkedSj) {
      navigate('surat-jalan-detail', { sjId: linkedSj.id, soId: so.id });
    } else {
      navigate('sales-order-form', { soId: so.id });
    }
  };

  const columns: DataTableColumn<SalesOrder>[] = [
    {
      key: 'number',
      label: 'Nomor SO',
      sortable: true,
      width: '215px',
      render: (so) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="doc-mono erp-link text-[13px] font-medium whitespace-nowrap">
            {so.number}
          </span>
          {so.type === 'Urgent' ? (
            <Badge tone="waiting" label="Urgent" className="px-1.5 text-[11px] shrink-0" />
          ) : null}
        </div>
      ),
      footer: <span className="text-on-surface-variant">{filtered.length} SO</span>,
    },
    {
      key: 'customerPoNumber',
      label: 'Customer PO',
      width: '130px',
      render: (so) => <span className="doc-mono text-[12px] text-on-surface-variant">{so.customerPoNumber}</span>,
    },
    {
      key: 'customer',
      label: 'Customer',
      sortable: true,
      render: (so) => (
        <div>
          <div className="font-medium text-on-surface truncate max-w-[230px]">
            {getCustomer(so.customerId)?.name ?? '-'}
          </div>
          {so.blockedReason ? (
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-error max-w-[260px]" title={so.blockedReason}>
              <Icon name="alertCircle" size={16} className="shrink-0" />
              <span className="truncate">{so.blockedReason}</span>
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: 'orderDate',
      label: 'Tgl Order',
      sortable: true,
      width: '110px',
      render: (so) => <span className="tabular-nums text-on-surface-variant">{formatDate(so.orderDate)}</span>,
    },
    {
      key: 'needDate',
      label: 'Need Date',
      sortable: true,
      width: '110px',
      render: (so) => (
        <span
          className={[
            'tabular-nums',
            so.billingStatus === 'Overdue' ? 'font-medium text-status-overdue' : 'text-on-surface',
          ].join(' ')}
        >
          {formatDate(so.needDate)}
        </span>
      ),
    },
    {
      key: 'qty',
      label: 'Kirim / Order',
      align: 'right',
      width: '140px',
      render: (so) => {
        const orderQty = so.lines.reduce((s, l) => s + l.qtyOrder, 0);
        const delivQty = so.lines.reduce((s, l) => s + l.qtyDelivered, 0);
        const over = delivQty > orderQty;
        return (
          <span className="tabular-nums whitespace-nowrap">
            <span className={over ? 'font-semibold text-error' : 'text-on-surface'}>
              {formatNumber(delivQty)}
            </span>
            <span className="text-on-surface-variant"> / {formatNumber(orderQty)}</span>
          </span>
        );
      },
      footer: (
        <span className="tabular-nums whitespace-nowrap">
          {formatNumber(totalQtyDelivered)} / {formatNumber(totalQtyOrder)}
        </span>
      ),
    },
    {
      key: 'total',
      label: 'Nilai Order',
      align: 'right',
      sortable: true,
      width: '140px',
      render: (so) => (
        <span className="tabular-nums font-medium text-on-surface">
          {formatCurrency(getSoTotal(so.lines))}
        </span>
      ),
      footer: <span className="tabular-nums">{formatCurrency(totalValue)}</span>,
    },
    {
      key: 'productionStatus',
      label: 'Produksi',
      width: '115px',
      render: (so) => (
        <Badge tone={productionTone(so.productionStatus)} label={so.productionStatus} />
      ),
    },
    {
      key: 'deliveryStatus',
      label: 'Pengiriman',
      width: '110px',
      render: (so) => (
        <Badge tone={deliveryTone(so.deliveryStatus)} label={so.deliveryStatus} />
      ),
    },
    {
      key: 'billingStatus',
      label: 'Penagihan',
      width: '115px',
      render: (so) => (
        <Badge tone={billingTone(so.billingStatus)} label={so.billingStatus} />
      ),
    },
  ];

  return (
    <div className="flex flex-col">
      <ControlPanel
        breadcrumbs={[
          { label: 'Sales', onClick: () => navigate('dashboard') },
          { label: 'Sales Order' },
        ]}
        leadingActions={
          <>
            <Button
              variant="primary"
              icon="plus"
              onClick={() => navigate('sales-order-form')}
            >
              Buat
            </Button>
            <Button
              variant="secondary"
              icon="refresh"
              onClick={simulateReload}
              title="Simulasi loading skeleton"
            >
              Muat ulang
            </Button>
            {selectedIds.size > 0 ? (
              <Button
                variant="secondary"
                icon="download"
                onClick={() =>
                  showToast(`${selectedIds.size} Sales Order ditandai untuk ekspor.`, 'info')
                }
              >
                Ekspor ({selectedIds.size})
              </Button>
            ) : null}
          </>
        }
        center={
          <div className="flex h-[34px] w-full max-w-[540px] items-center gap-1.5 rounded-[var(--radius-control)] border border-outline-variant bg-surface px-2 focus-within:border-primary">
            <Icon name="search" size={16} className="text-on-surface-variant shrink-0" />
            {periodFacet ? (
              <FacetChip
                label="Nov–Des 2026"
                onRemove={() => setPeriodFacet(false)}
              />
            ) : null}
            {facet !== 'all' ? (
              <FacetChip
                category="Filter"
                label={facet === 'urgent' ? 'Urgent' : 'Perlu Tindakan'}
                onRemove={() => setFacet('all')}
              />
            ) : null}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor SO, PO pelanggan, atau customer..."
              className="min-w-[120px] flex-1 bg-transparent text-[13px] text-on-surface outline-none placeholder:text-on-surface-variant/70"
            />
          </div>
        }
        trailing={
          <>
            <Pager from={1} to={filtered.length} total={filtered.length} />
            <ViewSwitcher
              value={viewMode}
              onChange={(v) => {
                setViewMode(v);
                if (v === 'pivot') navigate('dashboard');
              }}
              options={[
                { id: 'list', label: 'Daftar', icon: 'list' },
                { id: 'pivot', label: 'Pivot Dashboard', icon: 'table' },
              ]}
            />
          </>
        }
      />

      {/* Filter cepat status di atas tabel */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-1.5 text-[12px]">
        <div className="flex items-center gap-1.5">
          <span className="text-on-surface-variant">Filter cepat:</span>
          {(
            [
              { id: 'all', label: `Semua (${salesOrders.length})` },
              {
                id: 'urgent',
                label: `Urgent (${salesOrders.filter((s) => s.type === 'Urgent').length})`,
              },
              {
                id: 'attention',
                label: `Exception / Overdue (${salesOrders.filter((s) => s.deliveryStatus === 'Exception' || s.billingStatus === 'Overdue' || s.billingStatus === 'Terblokir').length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFacet(f.id)}
              className={[
                'h-[24px] rounded-[var(--radius-control)] border px-2.5 font-medium cursor-pointer transition-colors',
                facet === f.id
                  ? 'border-primary bg-primary-container text-on-primary-container'
                  : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-[var(--state-surface-hover)]',
              ].join(' ')}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="text-on-surface-variant">
          Tiga status (Produksi, Pengiriman, Penagihan) dipisah sesuai F-01.
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1440px] p-4">
        <div className="overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface">
          <DataTable
            columns={columns}
            rows={filtered}
            loading={loading}
            selectable
            selectedIds={selectedIds}
            onToggleRow={toggleRow}
            onToggleAll={toggleAll}
            sort={sort}
            onSort={handleSort}
            onRowClick={handleOpenRow}
            showFooter
            emptyTitle="Sales Order tidak ditemukan"
            emptyDescription="Tidak ada pesanan yang cocok dengan pencarian atau filter aktif."
            emptyActionLabel="Reset filter"
            onEmptyAction={handleResetFilters}
            rowClassName={(so) => {
              if (so.deliveryStatus === 'Exception' || so.billingStatus === 'Terblokir') {
                return 'bg-error-container/25 hover:bg-error-container/40';
              }
              if (so.billingStatus === 'Overdue') {
                return 'bg-status-overdue-container/25 hover:bg-status-overdue-container/40';
              }
              return '';
            }}
          />
        </div>
      </main>
    </div>
  );
}
