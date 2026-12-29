import { useMemo, useState } from 'react';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { Icon } from '../components/atoms/Icon';
import { FacetChip } from '../components/molecules/FacetChip';
import { PermissionNotice } from '../components/molecules/PermissionNotice';
import { ViewSwitcher } from '../components/molecules/ViewSwitcher';
import { ControlPanel } from '../components/organisms/ControlPanel';
import { DataTable, DataTableColumn } from '../components/organisms/DataTable';
import {
  ChartDatum,
  FlatComparisonChart,
} from '../components/organisms/FlatComparisonChart';
import { PivotMatrix } from '../components/organisms/PivotMatrix';
import { useErpStore } from '../context/ErpStoreContext';
import { PRODUCTION_DATES } from '../data/mockErpData';
import { BadgeTone, InventorySnapshot } from '../types/erp';
import { formatCurrency, formatDate, formatNumber, formatShortDate } from '../utils/format';

interface AttentionRow {
  id: string;
  docNumber: string;
  category: string;
  tone: BadgeTone;
  statusLabel: string;
  party: string;
  summary: string;
  metric: string;
  onOpen: () => void;
}

export function DashboardPage() {
  const {
    lanes,
    parts,
    productionLogs,
    salesOrders,
    suratJalanList,
    invoices,
    inventorySnapshots,
    getCustomer,
    navigate,
  } = useErpStore();

  const [selectedLane, setSelectedLane] = useState<string>('all');
  const [viewMode, setViewMode] = useState<string>('overview');

  const filteredLogs = useMemo(
    () =>
      selectedLane === 'all'
        ? productionLogs
        : productionLogs.filter((l) => l.laneId === selectedLane),
    [productionLogs, selectedLane],
  );

  const chartData: ChartDatum[] = useMemo(
    () =>
      PRODUCTION_DATES.map((date) => {
        const dayRows = filteredLogs.filter((l) => l.date === date);
        const target = dayRows.reduce((s, r) => s + r.targetPcs, 0);
        const actual = dayRows.reduce(
          (s, r) => s + r.actualPack * r.pcsPerPackSnapshot,
          0,
        );
        const ng = dayRows.reduce((s, r) => s + r.ngPcs, 0);
        return { label: formatShortDate(date), target, actual, ng };
      }),
    [filteredLogs],
  );

  const totalTarget = chartData.reduce((s, d) => s + d.target, 0);
  const totalActual = chartData.reduce((s, d) => s + d.actual, 0);
  const totalGap = totalTarget - totalActual;
  const totalOpenAr = invoices.reduce((s, inv) => s + (inv.total - inv.paidAmount), 0);

  const attentionRows: AttentionRow[] = useMemo(() => {
    const items: AttentionRow[] = [];

    suratJalanList
      .filter((sj) => sj.verificationStatus === 'Exception')
      .forEach((sj) => {
        items.push({
          id: `att-${sj.id}`,
          docNumber: sj.number,
          category: 'SJ Exception',
          tone: 'exception',
          statusLabel: 'Exception',
          party: getCustomer(sj.customerId)?.name ?? '-',
          summary: sj.verificationNote ?? 'Melebihi qty order SO.',
          metric: 'Blokir Billing',
          onOpen: () => navigate('surat-jalan-detail', { sjId: sj.id }),
        });
      });

    invoices
      .filter((inv) => inv.status === 'Overdue')
      .forEach((inv) => {
        const linkedSo = salesOrders.find((so) => so.number === inv.soNumbers[0]);
        items.push({
          id: `att-${inv.id}`,
          docNumber: inv.number,
          category: 'Piutang Overdue',
          tone: 'overdue',
          statusLabel: 'Overdue',
          party: getCustomer(inv.customerId)?.name ?? '-',
          summary: `Jatuh tempo ${formatDate(inv.dueDate)} (${linkedSo?.overdueDays ?? 12} hari lewat).`,
          metric: formatCurrency(inv.total - inv.paidAmount),
          onOpen: () => navigate('sales-orders'),
        });
      });

    suratJalanList
      .filter((sj) => sj.status !== 'Delivered')
      .forEach((sj) => {
        items.push({
          id: `att-undel-${sj.id}`,
          docNumber: sj.number,
          category: 'SJ Belum Delivered',
          tone: 'waiting',
          statusLabel: sj.status,
          party: getCustomer(sj.customerId)?.name ?? '-',
          summary: `Kirim ${formatDate(sj.shipDate)} via ${sj.vehicleNumber} (${sj.driverName}).`,
          metric: `${formatNumber(sj.lines.reduce((s, l) => s + l.qtyShipped, 0))} PCS`,
          onOpen: () => navigate('surat-jalan-detail', { sjId: sj.id }),
        });
      });

    salesOrders
      .filter((so) => so.type === 'Urgent' && so.deliveryStatus === 'Belum Kirim')
      .forEach((so) => {
        items.push({
          id: `att-so-${so.id}`,
          docNumber: so.number,
          category: 'SO Urgent',
          tone: 'process',
          statusLabel: so.productionStatus,
          party: getCustomer(so.customerId)?.name ?? '-',
          summary: `Need date ${formatDate(so.needDate)}. ${so.notes}`,
          metric: 'Prioritas Tinggi',
          onOpen: () => navigate('sales-orders'),
        });
      });

    return items;
  }, [suratJalanList, invoices, salesOrders, getCustomer, navigate]);

  const attentionColumns: DataTableColumn<AttentionRow>[] = [
    {
      key: 'docNumber',
      label: 'Dokumen',
      width: '150px',
      render: (r) => (
        <span className="doc-mono erp-link text-[13px] font-medium">{r.docNumber}</span>
      ),
    },
    {
      key: 'category',
      label: 'Kategori',
      width: '140px',
      render: (r) => <span className="font-medium text-on-surface">{r.category}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      width: '115px',
      render: (r) => <Badge tone={r.tone} label={r.statusLabel} />,
    },
    {
      key: 'party',
      label: 'Pelanggan',
      width: '210px',
      render: (r) => <span className="text-on-surface">{r.party}</span>,
    },
    {
      key: 'summary',
      label: 'Keterangan',
      render: (r) => <span className="text-on-surface-variant">{r.summary}</span>,
    },
    {
      key: 'metric',
      label: 'Dampak / Nilai',
      align: 'right',
      width: '150px',
      render: (r) => (
        <span className="tabular-nums font-medium text-on-surface">{r.metric}</span>
      ),
    },
  ];

  const stockColumns: DataTableColumn<InventorySnapshot>[] = [
    {
      key: 'category',
      label: 'Kategori',
      width: '130px',
      render: (s) => <span className="text-on-surface-variant">{s.category}</span>,
    },
    {
      key: 'item',
      label: 'Kode / Nama Item',
      render: (s) => (
        <div className="leading-tight">
          <div className="doc-mono whitespace-nowrap font-medium text-on-surface">
            {s.itemCode}
          </div>
          <div className="text-[12px] text-on-surface-variant">{s.itemName}</div>
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Lokasi',
      width: '150px',
      render: (s) => <span className="text-on-surface">{s.location}</span>,
    },
    {
      key: 'onHand',
      label: 'Saldo',
      align: 'right',
      width: '100px',
      render: (s) => (
        <span
          className={[
            'tabular-nums font-medium',
            s.onHand < s.minStock ? 'text-error' : 'text-on-surface',
          ].join(' ')}
        >
          {formatNumber(s.onHand)} {s.uom}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Kondisi',
      width: '110px',
      render: (s) =>
        s.onHand < s.minStock ? (
          <Badge tone="exception" label="Di Bawah Min" />
        ) : (
          <Badge tone="matched" label="Aman" />
        ),
    },
  ];

  return (
    <div className="flex flex-col">
      <ControlPanel
        breadcrumbs={[
          { label: 'Manajemen' },
          { label: 'Dashboard Operasional' },
        ]}
        subtitle="Sumber data langsung modul SO, SPK, Produksi, FG, SJ, dan Invoice"
        center={
          <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-control)] border border-outline-variant bg-surface px-2 py-1">
            <Icon name="search" size={16} className="text-on-surface-variant" />
            <FacetChip category="Periode" label="23–27 Des 2026" />
            {selectedLane !== 'all' ? (
              <FacetChip
                category="Lane"
                label={lanes.find((l) => l.id === selectedLane)?.code ?? selectedLane}
                onRemove={() => setSelectedLane('all')}
              />
            ) : null}
            <div className="mx-1 h-4 w-px bg-outline-variant" />
            <div className="flex items-center gap-1">
              {(['all', ...lanes.map((l) => l.id)] as const).map((laneKey) => {
                const active = selectedLane === laneKey;
                const label =
                  laneKey === 'all'
                    ? 'Semua Lane'
                    : lanes.find((l) => l.id === laneKey)?.code ?? laneKey;
                return (
                  <button
                    key={laneKey}
                    type="button"
                    onClick={() => setSelectedLane(laneKey)}
                    className={[
                      'h-[22px] rounded-[var(--radius-control)] px-2 text-[12px] font-medium cursor-pointer transition-colors',
                      active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-[var(--state-surface-hover)]',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        }
        trailing={
          <div className="flex items-center gap-2">
            <PermissionNotice text="Mode Read-Only (management)" />
            <ViewSwitcher
              value={viewMode}
              onChange={setViewMode}
              options={[
                { id: 'overview', label: 'Ringkasan', icon: 'chartBar' },
                { id: 'pivot', label: 'Matriks Pivot', icon: 'table' },
              ]}
            />
          </div>
        }
      />

      {/* Strip ringkasan datar menyatu dengan Control Panel (bukan KPI card) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-1.5 text-[12px]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-on-surface-variant">Target SPK</span>
            <span className="tabular-nums font-semibold text-on-surface">
              {formatNumber(totalTarget)} PCS
            </span>
          </div>
          <span className="h-3.5 w-px bg-outline-variant" aria-hidden="true" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-on-surface-variant">Aktual</span>
            <span className="tabular-nums font-semibold text-primary">
              {formatNumber(totalActual)} PCS
            </span>
          </div>
          <span className="h-3.5 w-px bg-outline-variant" aria-hidden="true" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-on-surface-variant">Gap Periode</span>
            <span
              className={[
                'tabular-nums font-semibold',
                totalGap > 0 ? 'text-error' : 'text-status-matched',
              ].join(' ')}
            >
              {formatNumber(totalGap)} PCS
            </span>
          </div>
          <span className="h-3.5 w-px bg-outline-variant" aria-hidden="true" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-on-surface-variant">Piutang Terbuka</span>
            <span className="tabular-nums font-semibold text-on-surface">
              {formatCurrency(totalOpenAr)}
            </span>
          </div>
          <span className="h-3.5 w-px bg-outline-variant" aria-hidden="true" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-on-surface-variant">SJ Exception</span>
            <span className="tabular-nums font-semibold text-error">
              {suratJalanList.filter((s) => s.verificationStatus === 'Exception').length} dokumen
            </span>
          </div>
        </div>
        <Button
          size="sm"
          variant="ghost"
          icon="factory"
          onClick={() => navigate('production-report')}
        >
          Buka Laporan Produksi
        </Button>
      </div>

      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 p-4">

        {viewMode === 'overview' ? (
          <>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
              <FlatComparisonChart
                title="Target vs Aktual Produksi Harian"
                subtitle="Gap dihitung harian dan tidak ditambahkan otomatis ke target hari berikutnya (F-03)."
                data={chartData}
              />

              <div className="overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface">
                <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-2">
                  <div>
                    <h2 className="text-[14px] font-semibold text-on-surface">
                      Saldo Stok Kritis &amp; Utama
                    </h2>
                    <p className="text-[12px] text-on-surface-variant">
                      Ledger Barang Jadi (FG) dan Bahan Baku (F-04, F-06)
                    </p>
                  </div>
                </div>
                <DataTable
                  columns={stockColumns}
                  rows={inventorySnapshots.map((s) => ({ ...s, id: s.itemCode }))}
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-2">
                <div className="flex items-center gap-2">
                  <Icon name="alertTriangle" size={16} className="text-error" />
                  <h2 className="text-[14px] font-semibold text-on-surface">
                    Daftar Perhatian (Exception, Overdue, Belum Delivered)
                  </h2>
                </div>
                <span className="text-[12px] text-on-surface-variant">
                  Klik baris untuk membuka dokumen terkait
                </span>
              </div>
              <DataTable
                columns={attentionColumns}
                rows={attentionRows}
                onRowClick={(row) => row.onOpen()}
              />
            </div>
          </>
        ) : null}

        <PivotMatrix
          title="Ringkasan Pivot Produksi — Lane × Tanggal"
          logs={filteredLogs}
          dates={PRODUCTION_DATES}
          lanes={selectedLane === 'all' ? lanes : lanes.filter((l) => l.id === selectedLane)}
          parts={parts}
          defaultMeasure="actual"
        />
      </main>
    </div>
  );
}
