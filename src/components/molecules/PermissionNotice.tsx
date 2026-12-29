import { Icon } from '../atoms/Icon';

interface PermissionNoticeProps {
  text: string;
  tone?: 'info' | 'exception';
}

export function PermissionNotice({
  text,
  tone = 'info',
}: PermissionNoticeProps) {
  const classes =
    tone === 'exception'
      ? 'border-error/35 bg-error-container/50 text-on-error-container'
      : 'border-outline-variant bg-surface-container-low text-on-surface-variant';

  return (
    <div
      className={[
        'inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 py-1 text-[12px] leading-[16px]',
        classes,
      ].join(' ')}
    >
      <Icon
        name={tone === 'exception' ? 'alertTriangle' : 'lock'}
        size={16}
        className={tone === 'exception' ? 'text-error shrink-0' : 'text-on-surface-variant shrink-0'}
      />
      <span>{text}</span>
    </div>
  );
}
