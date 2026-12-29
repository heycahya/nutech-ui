import { useState } from 'react';
import { ChatterEntry } from '../../types/erp';
import { Button } from '../atoms/Button';
import { Icon } from '../atoms/Icon';
import { Input } from '../atoms/Input';

interface ChatterProps {
  entries: ChatterEntry[];
  onAddEntry: (entry: Omit<ChatterEntry, 'id' | 'timestamp'>) => void;
}

type ComposerMode = 'message' | 'log' | 'activity' | null;

export function Chatter({ entries, onAddEntry }: ChatterProps) {
  const [mode, setMode] = useState<ComposerMode>(null);
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('30 Des 2026');

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || !mode) return;
    onAddEntry({
      kind: mode,
      author: 'Wahyu Nugroho',
      role: 'Admin Operasional',
      body: trimmed,
      dueDate: mode === 'activity' ? dueDate : undefined,
    });
    setText('');
    setMode(null);
  };

  return (
    <aside
      aria-label="Riwayat komunikasi dan audit log"
      className="flex flex-col rounded-[var(--radius-sheet)] border border-outline-variant bg-surface"
    >
      <div className="flex flex-wrap items-center gap-1.5 border-b border-outline-variant bg-surface-container-low px-3 py-2">
        <Button
          variant={mode === 'message' ? 'primary' : 'secondary'}
          size="sm"
          icon="send"
          onClick={() => setMode(mode === 'message' ? null : 'message')}
        >
          Kirim pesan
        </Button>
        <Button
          variant={mode === 'log' ? 'primary' : 'secondary'}
          size="sm"
          icon="note"
          onClick={() => setMode(mode === 'log' ? null : 'log')}
        >
          Catat log
        </Button>
        <Button
          variant={mode === 'activity' ? 'primary' : 'secondary'}
          size="sm"
          icon="clock"
          onClick={() => setMode(mode === 'activity' ? null : 'activity')}
        >
          Aktivitas
        </Button>
      </div>

      {mode ? (
        <div className="border-b border-outline-variant bg-surface-container-low/60 p-3">
          <div className="mb-1.5 text-[12px] font-medium text-on-surface-variant">
            {mode === 'message'
              ? 'Pesan ke pengikut dokumen (append-only)'
              : mode === 'log'
                ? 'Catatan internal (tidak terkirim ke pelanggan)'
                : 'Jadwalkan aktivitas tindak lanjut'}
          </div>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              mode === 'message'
                ? 'Tulis pesan untuk PIC pelanggan atau tim terkait...'
                : mode === 'log'
                  ? 'Tulis catatan verifikasi atau bukti fisik...'
                  : 'Tulis rencana tindak lanjut...'
            }
            className="w-full rounded-[var(--radius-control)] border border-outline-variant bg-surface p-2 text-[13px] text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary"
          />
          {mode === 'activity' ? (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[12px] text-on-surface-variant whitespace-nowrap">
                Tenggat:
              </span>
              <Input
                compact
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="max-w-[160px]"
              />
            </div>
          ) : null}
          <div className="mt-2 flex items-center justify-end gap-1.5">
            <Button size="sm" variant="ghost" onClick={() => setMode(null)}>
              Batal
            </Button>
            <Button size="sm" variant="primary" onClick={handleSubmit} disabled={!text.trim()}>
              Simpan
            </Button>
          </div>
        </div>
      ) : null}

      <div className="flex items-center justify-between border-b border-outline-variant/60 px-3 py-1.5 text-[12px] text-on-surface-variant">
        <span className="inline-flex items-center gap-1 font-medium">
          <Icon name="lock" size={16} />
          <span>Append-only audit trail</span>
        </span>
        <span className="tabular-nums">{entries.length} entri</span>
      </div>

      <ul className="divide-y divide-outline-variant/60 px-3">
        {entries.map((entry) => {
          const iconName =
            entry.kind === 'message'
              ? 'message'
              : entry.kind === 'activity'
                ? 'clock'
                : entry.kind === 'log'
                  ? 'note'
                  : 'infoCircle';

          const badgeBg =
            entry.kind === 'message'
              ? 'bg-secondary-container text-on-secondary-container'
              : entry.kind === 'activity'
                ? 'bg-status-waiting-container text-status-waiting'
                : entry.kind === 'system'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container text-on-surface-variant';

          return (
            <li key={entry.id} className="flex gap-2.5 py-2.5">
              <div
                className={[
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)]',
                  badgeBg,
                ].join(' ')}
              >
                <Icon name={iconName} size={16} />
              </div>
              <div className="min-w-0 flex-1 text-[13px] leading-[18px]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate font-semibold text-on-surface">
                    {entry.author}{' '}
                    <span className="text-[11px] font-normal text-on-surface-variant">
                      · {entry.role}
                    </span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap tabular-nums text-[11px] text-on-surface-variant">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="mt-0.5 text-on-surface">{entry.body}</p>
                {entry.fieldChange ? (
                  <div className="mt-1 inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-control)] border border-outline-variant bg-surface-container-low px-2 py-0.5 text-[12px]">
                    <span className="text-on-surface-variant">{entry.fieldChange.from}</span>
                    <Icon name="chevronRight" size={16} className="text-on-surface-variant" />
                    <span
                      className={
                        entry.fieldChange.to === 'Exception'
                          ? 'font-semibold text-error'
                          : 'font-semibold text-status-process'
                      }
                    >
                      {entry.fieldChange.to}
                    </span>
                    <span className="italic text-on-surface-variant">
                      ({entry.fieldChange.field})
                    </span>
                  </div>
                ) : null}
                {entry.dueDate ? (
                  <div className="mt-1 inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-status-waiting-container px-2 py-0.5 text-[12px] font-medium text-status-waiting">
                    <Icon name="calendar" size={16} />
                    <span>Tenggat: {entry.dueDate}</span>
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
