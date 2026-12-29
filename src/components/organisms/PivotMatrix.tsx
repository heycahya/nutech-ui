import { Fragment, useState } from 'react';
import { Lane, Part, ProductionLogRow } from '../../types/erp';
import { formatNumber, formatShortDate } from '../../utils/format';
import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';

export type PivotMeasure = 'actual' | 'gap' | 'ng' | 'downtime';

interface PivotMatrixProps {
  title: string;
  logs: ProductionLogRow[];
  dates: string[];
  lanes: Lane[];
  parts: Part[];
  defaultMeasure?: PivotMeasure;
}

const MEASURE_LABEL: Record<PivotMeasure, string> = {
  actual: 'Aktual (PCS)',
  gap: 'Gap (PCS)',
  ng: 'NG (PCS)',
  downtime: 'Downtime (Menit)',
};

function computeMeasure(rows: ProductionLogRow[], measure: PivotMeasure): number {
  return rows.reduce((sum, r) => {
    const actualPcs = r.actualPack * r.pcsPerPackSnapshot;
    if (measure === 'actual') return sum + actualPcs;
    if (measure === 'gap') return sum + (r.targetPcs - actualPcs);
    if (measure === 'ng') return sum + r.ngPcs;
    return sum + r.downtimeMinutes;
  }, 0);
}

export function PivotMatrix({
  title,
  logs,
  dates,
  lanes,
  parts,
  defaultMeasure = 'actual',
}: PivotMatrixProps) {
  const [measure, setMeasure] = useState<PivotMeasure>(defaultMeasure);
  const [expandedLaneIds, setExpandedLaneIds] = useState<Set<string>>(
    () => new Set([lanes[0]?.id ?? '']),
  );

  const toggleLane = (laneId: string) => {
    setExpandedLaneIds((prev) => {
      const next = new Set(prev);
      if (next.has(laneId)) next.delete(laneId);
      else next.add(laneId);
      return next;
    });
  };

  const renderValue = (val: number, hasRows: boolean) => {
    if (!hasRows) return <span className="text-on-surface-variant/40">—</span>;
    if (measure === 'gap' && val > 0) {
      return <span className="font-medium text-error">{formatNumber(val)}</span>;
    }
    if (measure === 'gap' && val < 0) {
      return <span className="font-medium text-status-matched">{formatNumber(val)}</span>;
    }
    return <span>{formatNumber(val)}</span>;
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-2">
        <div className="flex items-center gap-2">
          <Icon name="table" size={16} className="text-primary" />
          <h2 className="text-[14px] font-semibold text-on-surface">{title}</h2>
          <span className="text-[12px] text-on-surface-variant">
            · Ukuran: {MEASURE_LABEL[measure]}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {(['actual', 'gap', 'ng', 'downtime'] as PivotMeasure[]).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={measure === m ? 'primary' : 'secondary'}
              onClick={() => setMeasure(m)}
            >
              {MEASURE_LABEL[m]}
            </Button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto p-3">
        <table className="w-full border-collapse border border-outline-variant text-[13px] leading-[18px]">
          <thead>
            <tr className="h-[32px] bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
              <th
                rowSpan={2}
                className="min-w-[240px] border border-outline-variant px-3 text-left text-on-surface"
              >
                Lane / Part
              </th>
              <th
                colSpan={dates.length}
                className="border border-outline-variant px-2 py-1 text-center text-on-surface"
              >
                Periode Harian (Desember 2026) — {MEASURE_LABEL[measure]}
              </th>
              <th
                rowSpan={2}
                className="min-w-[100px] border border-outline-variant px-3 text-right text-on-surface"
              >
                Total
              </th>
            </tr>
            <tr className="h-[28px] bg-surface-container-low text-[12px] font-medium text-on-surface-variant">
              {dates.map((d) => (
                <th
                  key={d}
                  className="min-w-[92px] border border-outline-variant px-2.5 text-right tabular-nums"
                >
                  {formatShortDate(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lanes.map((lane) => {
              const laneLogs = logs.filter((l) => l.laneId === lane.id);
              const expanded = expandedLaneIds.has(lane.id);
              const laneParts = parts.filter((p) =>
                laneLogs.some((l) => l.partId === p.id),
              );
              return (
                <Fragment key={lane.id}>
                  <tr className="h-[34px] bg-surface hover:bg-[var(--state-surface-hover)]/60">
                    <td className="border border-outline-variant px-3 font-medium text-on-surface">
                      <button
                        type="button"
                        onClick={() => toggleLane(lane.id)}
                        className="inline-flex items-center gap-1.5 cursor-pointer text-left"
                      >
                        <Icon
                          name={expanded ? 'chevronDown' : 'chevronRight'}
                          size={16}
                          className="text-on-surface-variant"
                        />
                        <span>{lane.name}</span>
                      </button>
                    </td>
                    {dates.map((d) => {
                      const cellLogs = laneLogs.filter((l) => l.date === d);
                      return (
                        <td
                          key={`${lane.id}-${d}`}
                          className="border border-outline-variant px-2.5 text-right tabular-nums"
                        >
                          {renderValue(computeMeasure(cellLogs, measure), cellLogs.length > 0)}
                        </td>
                      );
                    })}
                    <td className="border border-outline-variant bg-surface-container-low/60 px-3 text-right font-semibold tabular-nums">
                      {renderValue(computeMeasure(laneLogs, measure), laneLogs.length > 0)}
                    </td>
                  </tr>

                  {expanded
                    ? laneParts.map((part) => {
                        const partLogs = laneLogs.filter((l) => l.partId === part.id);
                        return (
                          <tr
                            key={`${lane.id}-${part.id}`}
                            className="h-[32px] bg-surface-container-low/35 hover:bg-[var(--state-surface-hover)]/60"
                          >
                            <td className="border border-outline-variant py-1 pl-9 pr-3 text-on-surface-variant">
                              <span className="doc-mono mr-1.5 text-[12px] text-on-surface">
                                {part.code}
                              </span>
                              <span>{part.name}</span>
                            </td>
                            {dates.map((d) => {
                              const cellLogs = partLogs.filter((l) => l.date === d);
                              return (
                                <td
                                  key={`${part.id}-${d}`}
                                  className="border border-outline-variant px-2.5 text-right tabular-nums"
                                >
                                  {renderValue(
                                    computeMeasure(cellLogs, measure),
                                    cellLogs.length > 0,
                                  )}
                                </td>
                              );
                            })}
                            <td className="border border-outline-variant bg-surface-container-low/60 px-3 text-right font-medium tabular-nums">
                              {renderValue(computeMeasure(partLogs, measure), partLogs.length > 0)}
                            </td>
                          </tr>
                        );
                      })
                    : null}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="h-[34px] bg-surface-container font-semibold text-on-surface">
              <td className="border border-outline-variant px-3">Total Keseluruhan</td>
              {dates.map((d) => {
                const dayLogs = logs.filter((l) => l.date === d);
                return (
                  <td
                    key={`tot-${d}`}
                    className="border border-outline-variant px-2.5 text-right tabular-nums"
                  >
                    {renderValue(computeMeasure(dayLogs, measure), dayLogs.length > 0)}
                  </td>
                );
              })}
              <td className="border border-outline-variant px-3 text-right tabular-nums">
                {renderValue(computeMeasure(logs, measure), logs.length > 0)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
