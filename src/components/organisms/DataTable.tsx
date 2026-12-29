import { ReactNode } from 'react';
import { Checkbox } from '../atoms/Checkbox';
import { Icon } from '../atoms/Icon';
import { Skeleton } from '../atoms/Skeleton';
import { EmptyState } from '../molecules/EmptyState';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  width?: string;
  sortable?: boolean;
  render: (row: T) => ReactNode;
  footer?: ReactNode;
}

export interface SortState {
  key: string;
  dir: 'asc' | 'desc';
}

interface DataTableProps<T extends { id: string }> {
  columns: DataTableColumn<T>[];
  rows: T[];
  loading?: boolean;
  selectable?: boolean;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string) => void;
  onToggleAll?: () => void;
  sort?: SortState;
  onSort?: (key: string) => void;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  showFooter?: boolean;
  compactBorder?: boolean;
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  loading = false,
  selectable = false,
  selectedIds,
  onToggleRow,
  onToggleAll,
  sort,
  onSort,
  onRowClick,
  rowClassName,
  emptyTitle = 'Tidak ada data yang cocok',
  emptyDescription = 'Ubah kata kunci pencarian atau hapus filter aktif.',
  emptyActionLabel,
  onEmptyAction,
  showFooter = false,
  compactBorder = false,
}: DataTableProps<T>) {
  const allSelected =
    rows.length > 0 && selectedIds ? rows.every((r) => selectedIds.has(r.id)) : false;

  const alignClass = (align?: 'left' | 'right' | 'center') =>
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';

  return (
    <div
      className={[
        'w-full overflow-x-auto bg-surface',
        compactBorder ? 'rounded-[var(--radius-control)] border border-outline-variant' : '',
      ].join(' ')}
    >
      <table className="w-full border-collapse text-[13px] leading-[18px]">
        <thead>
          <tr className="h-[34px] border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
            {selectable ? (
              <th className="w-9 px-3 text-center">
                <Checkbox
                  label="Pilih semua baris"
                  checked={allSelected}
                  onChange={onToggleAll}
                />
              </th>
            ) : null}
            {columns.map((col) => (
              <th
                key={col.key}
                style={col.width ? { width: col.width } : undefined}
                className={[
                  'px-2.5 py-1.5 whitespace-nowrap select-none',
                  alignClass(col.align),
                ].join(' ')}
              >
                {col.sortable && onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort(col.key)}
                    className={[
                      'inline-flex items-center gap-1 font-semibold hover:text-on-surface cursor-pointer',
                      col.align === 'right' ? 'flex-row-reverse' : '',
                      sort?.key === col.key ? 'text-primary' : 'text-on-surface-variant',
                    ].join(' ')}
                  >
                    <span>{col.label}</span>
                    <Icon
                      name={
                        sort?.key === col.key
                          ? sort.dir === 'asc'
                            ? 'sortAsc'
                            : 'sortDesc'
                          : 'arrowsSort'
                      }
                      size={16}
                    />
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 6 }).map((_, rIdx) => (
              <tr key={`sk-${rIdx}`} className="h-[34px] border-b border-outline-variant/70">
                {selectable ? (
                  <td className="px-3">
                    <Skeleton className="mx-auto h-3.5 w-3.5" />
                  </td>
                ) : null}
                {columns.map((col) => (
                  <td key={`${col.key}-${rIdx}`} className="px-2.5">
                    <Skeleton className="h-3.5 w-4/5" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)}>
                <EmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                  actionLabel={emptyActionLabel}
                  onAction={onEmptyAction}
                />
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const selected = selectedIds?.has(row.id) ?? false;
              const customRowClass = rowClassName?.(row) ?? '';
              return (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={[
                    'h-[34px] border-b border-outline-variant/70 transition-colors',
                    selected ? 'bg-primary-container/40' : 'hover:bg-[var(--state-surface-hover)]/60',
                    onRowClick ? 'cursor-pointer' : '',
                    customRowClass,
                  ].join(' ')}
                >
                  {selectable ? (
                    <td
                      className="px-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        label={`Pilih baris ${row.id}`}
                        checked={selected}
                        onChange={() => onToggleRow?.(row.id)}
                      />
                    </td>
                  ) : null}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={[
                        'px-2.5 py-1.5 align-middle',
                        alignClass(col.align),
                      ].join(' ')}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
        {showFooter && !loading && rows.length > 0 ? (
          <tfoot>
            <tr className="h-[36px] border-t border-b border-outline-variant bg-surface-container-low text-[13px] font-semibold text-on-surface">
              {selectable ? <td className="px-3" /> : null}
              {columns.map((col) => (
                <td
                  key={`ft-${col.key}`}
                  className={['px-2.5 py-1.5', alignClass(col.align)].join(' ')}
                >
                  {col.footer ?? null}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
