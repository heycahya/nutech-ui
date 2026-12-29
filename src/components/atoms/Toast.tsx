import { useEffect } from 'react';
import { Icon } from './Icon';

interface ToastProps {
  message: string;
  tone: 'info' | 'matched' | 'exception';
  onClose: () => void;
}

const TONE_CLASS = {
  info: 'border-outline bg-surface text-on-surface',
  matched: 'border-status-matched bg-status-matched-container text-status-matched',
  exception: 'border-error bg-error-container text-on-error-container',
};

export function Toast({ message, tone, onClose }: ToastProps) {
  useEffect(() => {
    const t = window.setTimeout(onClose, 4000);
    return () => window.clearTimeout(t);
  }, [message, onClose]);

  const iconName =
    tone === 'matched' ? 'circleCheck' : tone === 'exception' ? 'alertCircle' : 'infoCircle';

  return (
    <div
      role="status"
      className={[
        'fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-[13px] font-medium shadow-[var(--shadow-overlay)]',
        TONE_CLASS[tone],
      ].join(' ')}
    >
      <Icon name={iconName} size={16} />
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-[var(--radius-control)] hover:bg-[var(--state-surface-hover)] cursor-pointer"
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
