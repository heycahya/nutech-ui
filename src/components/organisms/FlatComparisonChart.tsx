import { useState } from 'react';
import { formatNumber } from '../../utils/format';

export interface ChartDatum {
  label: string;
  target: number;
  actual: number;
  ng: number;
}

interface FlatComparisonChartProps {
  title: string;
  subtitle: string;
  data: ChartDatum[];
}

export function FlatComparisonChart({
  title,
  subtitle,
  data,
}: FlatComparisonChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 680;
  const height = 220;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 14;
  const padBottom = 34;

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const maxVal = Math.max(
    1000,
    ...data.flatMap((d) => [d.target, d.actual]),
  );
  const yMax = Math.ceil(maxVal / 1000) * 1000;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(yMax * t));

  const groupW = data.length > 0 ? innerW / data.length : innerW;
  const barW = Math.min(26, Math.max(12, groupW * 0.26));
  const gap = 4;

  return (
    <div className="overflow-hidden rounded-[var(--radius-sheet)] border border-outline-variant bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant bg-surface-container-low px-4 py-2">
        <div>
          <h2 className="text-[14px] font-semibold text-on-surface">{title}</h2>
          <p className="text-[12px] text-on-surface-variant">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-[12px] text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-outline-variant" />
            <span>Target SPK (PCS)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-primary" />
            <span>Aktual (PCS)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-secondary" />
            <span>Tercapai / Lebih</span>
          </span>
        </div>
      </div>

      <div className="relative px-3 py-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Grafik perbandingan Target dan Aktual produksi"
          className="h-[220px] w-full"
        >
          {ticks.map((tick) => {
            const y = padTop + innerH - (tick / yMax) * innerH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--color-outline-variant)"
                  strokeWidth={1}
                  strokeDasharray={tick === 0 ? undefined : '2 2'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--color-on-surface-variant)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  {formatNumber(tick)}
                </text>
              </g>
            );
          })}

          {data.map((d, idx) => {
            const cx = padLeft + groupW * idx + groupW / 2;
            const targetH = (d.target / yMax) * innerH;
            const actualH = (d.actual / yMax) * innerH;
            const targetX = cx - barW - gap / 2;
            const actualX = cx + gap / 2;
            const isOver = d.actual >= d.target;
            const hovered = hoveredIdx === idx;

            return (
              <g
                key={d.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {hovered ? (
                  <rect
                    x={padLeft + groupW * idx + 4}
                    y={padTop}
                    width={groupW - 8}
                    height={innerH}
                    fill="var(--color-surface-container-low)"
                  />
                ) : null}
                <rect
                  x={targetX}
                  y={padTop + innerH - targetH}
                  width={barW}
                  height={Math.max(1, targetH)}
                  rx={2}
                  fill="var(--color-outline-variant)"
                />
                <rect
                  x={actualX}
                  y={padTop + innerH - actualH}
                  width={barW}
                  height={Math.max(1, actualH)}
                  rx={2}
                  fill={isOver ? 'var(--color-secondary)' : 'var(--color-primary)'}
                />
                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  fill="var(--color-on-surface)"
                  fontSize="12"
                  fontWeight={hovered ? 600 : 500}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredIdx !== null && data[hoveredIdx] ? (
          <div className="pointer-events-none absolute right-5 top-4 rounded-[var(--radius-control)] border border-outline-variant bg-surface px-2.5 py-1.5 text-[12px] shadow-[var(--shadow-overlay)]">
            <div className="font-semibold text-on-surface">{data[hoveredIdx].label}</div>
            <div className="mt-0.5 grid grid-cols-2 gap-x-4 tabular-nums">
              <span className="text-on-surface-variant">Target</span>
              <span className="text-right font-medium">{formatNumber(data[hoveredIdx].target)} PCS</span>
              <span className="text-on-surface-variant">Aktual</span>
              <span className="text-right font-medium">{formatNumber(data[hoveredIdx].actual)} PCS</span>
              <span className="text-on-surface-variant">Gap</span>
              <span className="text-right font-medium">
                {formatNumber(data[hoveredIdx].target - data[hoveredIdx].actual)} PCS
              </span>
              <span className="text-on-surface-variant">NG</span>
              <span className="text-right font-medium">{formatNumber(data[hoveredIdx].ng)} PCS</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
