import { useMemo, useState } from 'react';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { Icon } from '../components/atoms/Icon';
import { Input } from '../components/atoms/Input';
import { Select } from '../components/atoms/Select';
import { FacetChip } from '../components/molecules/FacetChip';
import { PermissionNotice } from '../components/molecules/PermissionNotice';
import { ControlPanel } from '../components/organisms/ControlPanel';
import { PivotMatrix } from '../components/organisms/PivotMatrix';
import { useErpStore } from '../context/ErpStoreContext';
import { PRODUCTION_DATES } from '../data/mockErpData';
import { DowntimeCategory } from '../types/erp';
import { formatDate, formatNumber } from '../utils/format';

const DOWNTIME_OPTIONS: DowntimeCategory[] = [
  'Tidak ada',
  'Dies changeover',
  'Blade sharpening',
  'Machine repair',
  'Power outage',
  'Lainnya',
];

export function ProductionReportPage() {
  const {
    lanes,
    parts,
    productionLogs,
    getLane,
    getPart,
    updateProductionLog,
    showToast,
    navigate,
  } = useErpStore();

  const [selectedLaneId, setSelectedLaneId] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-27');

  const dayRows = useMemo(
    () =>
      productionLogs.filter(
        (r) =>
          r.date === selectedDate &&
          (selectedLaneId === 'all' || r.laneId === selectedLaneId),
      ),
    [productionLogs, selectedDate, selectedLaneId],
  );

  const totalTarget = dayRows.reduce((s, r) => s + r.targetPcs, 0);
  const totalActualPcs = dayRows.reduce(
    (s, r) => s + r.actualPack * r.pcsPerPackSnapshot,
    0,
  );
  const totalGap = totalTarget - totalActualPcs;
  const totalNg = dayRows.reduce((s, r) => s + r.ngPcs, 0);
  const totalDowntime = dayRows.reduce((s, r) => s + r.downtimeMinutes, 0);

  return (
    <div className="flex flex-col">
      <ControlPanel
        breadcrumbs={[
          { label: 'Produksi', onClick: () => navigate('dashboard') },
          { label: 'Laporan Produksi Harian' },
        ]}
        subtitle="Konversi pack ke PCS mengikuti rasio lane-part (F-14)"
        leadingActions={
          <Button
            variant="primary"
            icon="save"
            onClick={() =>
              showToast(
                `Laporan tanggal ${formatDate(selectedDate)} tersimpan (${formatNumber(totalActualPcs)} PCS).`,
                'matched',
              )
            }
          >
            Simpan Laporan
          </Button>
        }
        center={
          <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-control)] border border-outline-variant bg-surface px-2 py-1">
            <Icon name="filter" size={16} className="text-on-surface-variant" />
            <FacetChip category="Tanggal" label={formatDate(selectedDate)} />
            {selectedLaneId !== 'all' ? (
              <FacetChip
                category="Lane"
                label={getLane(selectedLaneId)?.code ?? selectedLaneId}
                onRemove={() => setSelectedLaneId('all')}
              />
            ) : null}
            <div className="mx-1 h-4 w-px bg-outline-variant" />
            <select
              aria-label="Pilih lane"
              value={selectedLaneId}
              onChange={(e) => setSelectedLaneId(e.target.value)}
              className="h-[24px] rounded-[var(--radius-control)] border border-outline-variant bg-surface-container-low px-2 text-[12px] font-medium text-on-surface cursor-pointer"
            >
              <option value="all">Semua Lane</option>
              {lanes.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code} — {l.supervisor}
                </option>
              ))}
            </select>
            <select
              aria-label="Ganti tanggal"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-[24px] rounded-[var(--radius-control)] border border-outline-variant bg-surface-container-low px-2 text-[12px] font-medium text-on-surface tabular-nums cursor-pointer"
            >
              {PRODUCTION_DATES.map((d) => (
                <option key={d} value={d}>
                  Ganti: {formatDate(d)}
                </option>
              ))}
            </select>
          </div>
        }
        trailing={<PermissionNotice text="Target SPK terkunci (khusus PPIC)" />}
      />

      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 p-4">
        {/* Tabel Editable Rapat */}
        <section className="overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-2">
            <div className="flex items-center gap-2">
              <Icon name="factory" size={16} className="text-primary" />
              <h2 className="text-[14px] font-semibold text-on-surface">
                Input Harian — {formatDate(selectedDate)}
              </h2>
            </div>
            <div className="text-[12px] text-on-surface-variant">
              Gap = Target − Aktual (tidak ditambahkan otomatis ke target hari berikutnya)
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[13px] leading-[18px]">
              <thead>
                <tr className="h-[34px] border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
                  <th className="w-[82px] px-2.5 text-left whitespace-nowrap">Lane</th>
                  <th className="w-[162px] px-2.5 text-left whitespace-nowrap">No. SPK</th>
                  <th className="min-w-[205px] px-2.5 text-left whitespace-nowrap">Part</th>
                  <th className="w-[112px] px-2.5 text-right whitespace-nowrap">
                    <span className="inline-flex items-center justify-end gap-1 whitespace-nowrap">
                      <Icon name="lock" size={16} className="shrink-0" />
                      <span>Target PCS</span>
                    </span>
                  </th>
                  <th className="w-[92px] px-2 text-right whitespace-nowrap">Aktual Pack</th>
                  <th className="w-[62px] px-2 text-right whitespace-nowrap">Rasio</th>
                  <th className="w-[96px] px-2 text-right whitespace-nowrap">Aktual PCS</th>
                  <th className="w-[92px] px-2 text-right whitespace-nowrap">Gap PCS</th>
                  <th className="w-[78px] px-2 text-right whitespace-nowrap">NG PCS</th>
                  <th className="w-[78px] px-2 text-right whitespace-nowrap">DT (mnt)</th>
                  <th className="w-[162px] px-2 text-left whitespace-nowrap">Kategori Downtime</th>
                  <th className="min-w-[140px] px-2.5 text-left whitespace-nowrap">Catatan / Ref QC</th>
                </tr>
              </thead>
              <tbody>
                {dayRows.map((row) => {
                  const lane = getLane(row.laneId);
                  const part = getPart(row.partId);
                  const actualPcs = row.actualPack * row.pcsPerPackSnapshot;
                  const gap = row.targetPcs - actualPcs;
                  return (
                    <tr
                      key={row.id}
                      className="h-[38px] border-b border-outline-variant/70 hover:bg-[var(--state-surface-hover)]/40"
                    >
                      <td className="px-2.5">
                        <span className="doc-mono font-medium text-on-surface">
                          {lane?.code}
                        </span>
                      </td>
                      <td className="px-2.5 whitespace-nowrap">
                        <span className="doc-mono text-[12px] text-on-surface-variant whitespace-nowrap">
                          {row.spkNumber}
                        </span>
                      </td>
                      <td className="px-2.5">
                        <div className="leading-tight">
                          <span className="doc-mono mr-1.5 font-medium text-on-surface">
                            {part?.code}
                          </span>
                          <span className="text-on-surface-variant">{part?.name}</span>
                        </div>
                      </td>
                      <td className="bg-surface-container-low/60 px-2.5 text-right tabular-nums font-medium text-on-surface-variant">
                        {formatNumber(row.targetPcs)}
                      </td>
                      <td className="px-1.5 py-1">
                        <Input
                          compact
                          tabular
                          type="number"
                          min={0}
                          value={row.actualPack}
                          className="text-right"
                          onChange={(e) =>
                            updateProductionLog(row.id, {
                              actualPack: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="px-2.5 text-right tabular-nums text-[12px] text-on-surface-variant">
                        ×{row.pcsPerPackSnapshot}
                      </td>
                      <td className="px-2.5 text-right tabular-nums font-semibold text-primary">
                        {formatNumber(actualPcs)}
                      </td>
                      <td className="px-2 text-right tabular-nums">
                        {gap > 0 ? (
                          <Badge tone="exception" label={formatNumber(gap)} />
                        ) : gap < 0 ? (
                          <Badge tone="matched" label={formatNumber(gap)} />
                        ) : (
                          <Badge tone="matched" label="0" />
                        )}
                      </td>
                      <td className="px-1.5 py-1">
                        <Input
                          compact
                          tabular
                          type="number"
                          min={0}
                          value={row.ngPcs}
                          className="text-right"
                          onChange={(e) =>
                            updateProductionLog(row.id, {
                              ngPcs: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="px-1.5 py-1">
                        <Input
                          compact
                          tabular
                          type="number"
                          min={0}
                          value={row.downtimeMinutes}
                          className="text-right"
                          onChange={(e) =>
                            updateProductionLog(row.id, {
                              downtimeMinutes: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </td>
                      <td className="px-1.5 py-1">
                        <Select
                          compact
                          value={row.downtimeCategory}
                          onChange={(e) =>
                            updateProductionLog(row.id, {
                              downtimeCategory: e.target.value as DowntimeCategory,
                            })
                          }
                        >
                          {DOWNTIME_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-2.5 text-[12px] text-on-surface-variant">
                        <div className="truncate max-w-[180px]" title={row.downtimeNote || row.qcRef}>
                          {row.downtimeNote || row.qcRef}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="h-[34px] bg-surface-container-low font-semibold text-on-surface">
                  <td colSpan={3} className="px-2.5 text-on-surface-variant">
                    Total {formatDate(selectedDate)} ({dayRows.length} baris part)
                  </td>
                  <td className="px-2.5 text-right tabular-nums">
                    {formatNumber(totalTarget)}
                  </td>
                  <td className="px-2.5 text-right tabular-nums">
                    {formatNumber(dayRows.reduce((s, r) => s + r.actualPack, 0))}
                  </td>
                  <td />
                  <td className="px-2.5 text-right tabular-nums text-primary">
                    {formatNumber(totalActualPcs)}
                  </td>
                  <td className="px-2 text-right tabular-nums">
                    <span className={totalGap > 0 ? 'text-error' : 'text-status-matched'}>
                      {formatNumber(totalGap)}
                    </span>
                  </td>
                  <td className="px-2.5 text-right tabular-nums">
                    {formatNumber(totalNg)}
                  </td>
                  <td className="px-2.5 text-right tabular-nums">
                    {formatNumber(totalDowntime)}
                  </td>
                  <td colSpan={2} className="px-2.5 text-[12px] font-normal text-on-surface-variant">
                    Non-cascade: gap tidak diteruskan ke hari berikutnya
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Matriks Pivot Lane x Tanggal */}
        <PivotMatrix
          title="Matriks Pivot Lane × Tanggal (Desember 2026)"
          logs={
            selectedLaneId === 'all'
              ? productionLogs
              : productionLogs.filter((l) => l.laneId === selectedLaneId)
          }
          dates={PRODUCTION_DATES}
          lanes={
            selectedLaneId === 'all'
              ? lanes
              : lanes.filter((l) => l.id === selectedLaneId)
          }
          parts={parts}
          defaultMeasure="gap"
        />
      </main>
    </div>
  );
}
