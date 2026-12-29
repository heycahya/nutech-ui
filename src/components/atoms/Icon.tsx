import type { ComponentType } from 'react';
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconArrowsSort,
  IconCalendar,
  IconChartBar,
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconClock,
  IconDeviceFloppy,
  IconDownload,
  IconFileInvoice,
  IconFileText,
  IconFilter,
  IconHome,
  IconInfoCircle,
  IconLayoutDashboard,
  IconList,
  IconLoader2,
  IconLock,
  IconMessage,
  IconNote,
  IconPlus,
  IconPrinter,
  IconReceipt,
  IconRefresh,
  IconSearch,
  IconSend,
  IconShoppingCart,
  IconSortAscending,
  IconSortDescending,
  IconTable,
  IconTrash,
  IconTruck,
  IconUser,
  IconX,
  IconBuildingFactory2,
  IconPackage,
} from '@tabler/icons-react';

export const ICON_MAP = {
  alertCircle: IconAlertCircle,
  alertTriangle: IconAlertTriangle,
  arrowsSort: IconArrowsSort,
  calendar: IconCalendar,
  chartBar: IconChartBar,
  check: IconCheck,
  chevronDown: IconChevronDown,
  chevronLeft: IconChevronLeft,
  chevronRight: IconChevronRight,
  circleCheck: IconCircleCheck,
  clock: IconClock,
  save: IconDeviceFloppy,
  download: IconDownload,
  fileInvoice: IconFileInvoice,
  fileText: IconFileText,
  filter: IconFilter,
  home: IconHome,
  infoCircle: IconInfoCircle,
  dashboard: IconLayoutDashboard,
  list: IconList,
  loader: IconLoader2,
  lock: IconLock,
  message: IconMessage,
  note: IconNote,
  plus: IconPlus,
  printer: IconPrinter,
  receipt: IconReceipt,
  refresh: IconRefresh,
  search: IconSearch,
  send: IconSend,
  shoppingCart: IconShoppingCart,
  sortAsc: IconSortAscending,
  sortDesc: IconSortDescending,
  table: IconTable,
  trash: IconTrash,
  truck: IconTruck,
  user: IconUser,
  x: IconX,
  factory: IconBuildingFactory2,
  package: IconPackage,
} as const satisfies Record<string, ComponentType<{ size?: number; stroke?: number; className?: string }>>;

export type IconName = keyof typeof ICON_MAP;

interface IconProps {
  name: IconName;
  size?: 16 | 20;
  className?: string;
}

export function Icon({ name, size = 16, className = '' }: IconProps) {
  const Component = ICON_MAP[name];
  return <Component size={size} stroke={1.75} className={className} aria-hidden="true" />;
}
