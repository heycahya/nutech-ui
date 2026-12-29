import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import {
  CUSTOMER_PART_PRICES,
  CUSTOMERS,
  INITIAL_PRODUCTION_LOGS,
  INVENTORY_SNAPSHOTS,
  INVOICES,
  LANES,
  PACK_CONVERSIONS,
  PARTS,
  SALES_ORDERS,
  SURAT_JALAN_LIST,
} from '../data/mockErpData';
import {
  ChatterEntry,
  Customer,
  DowntimeCategory,
  InventorySnapshot,
  InvoiceSummary,
  Lane,
  Part,
  ProductionLogRow,
  RouteId,
  SalesOrder,
  SuratJalan,
} from '../types/erp';
import { formatTimestampNow } from '../utils/format';

interface ToastState {
  message: string;
  tone: 'info' | 'matched' | 'exception';
}

interface ErpStoreValue {
  route: RouteId;
  navigate: (next: RouteId, opts?: { soId?: string; sjId?: string }) => void;
  activeSoId: string;
  activeSjId: string;
  customers: Customer[];
  parts: Part[];
  lanes: Lane[];
  salesOrders: SalesOrder[];
  suratJalanList: SuratJalan[];
  invoices: InvoiceSummary[];
  productionLogs: ProductionLogRow[];
  inventorySnapshots: InventorySnapshot[];
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  clearToast: () => void;
  getCustomer: (id: string) => Customer | undefined;
  getPart: (id: string) => Part | undefined;
  getLane: (id: string) => Lane | undefined;
  getPackRatio: (laneId: string, partId: string) => number | undefined;
  getDefaultPrice: (customerId: string, partId: string) => number;
  addSalesOrder: (order: SalesOrder) => void;
  setSjStatus: (sjId: string, status: SuratJalan['status']) => void;
  addSjChatter: (
    sjId: string,
    entry: Omit<ChatterEntry, 'id' | 'timestamp'>,
  ) => void;
  updateProductionLog: (
    logId: string,
    patch: Partial<
      Pick<
        ProductionLogRow,
        'actualPack' | 'ngPcs' | 'downtimeMinutes' | 'downtimeCategory' | 'downtimeNote'
      >
    >,
  ) => void;
}

const ErpStoreContext = createContext<ErpStoreValue | null>(null);

const VALID_ROUTES: RouteId[] = [
  'dashboard',
  'sales-orders',
  'sales-order-form',
  'surat-jalan-detail',
  'production-report',
];

function getInitialRoute(): RouteId {
  const param = new URLSearchParams(window.location.search).get('screen');
  if (param && VALID_ROUTES.includes(param as RouteId)) {
    return param as RouteId;
  }
  return 'dashboard';
}

function getInitialSjId(): string {
  const param = new URLSearchParams(window.location.search).get('sj');
  if (param && SURAT_JALAN_LIST.some((s) => s.id === param)) {
    return param;
  }
  return 'sj-0084';
}

export function ErpStoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteId>(getInitialRoute);
  const [activeSoId, setActiveSoId] = useState<string>('so-0041');
  const [activeSjId, setActiveSjId] = useState<string>(getInitialSjId);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(SALES_ORDERS);
  const [suratJalanList, setSuratJalanList] = useState<SuratJalan[]>(SURAT_JALAN_LIST);
  const [productionLogs, setProductionLogs] =
    useState<ProductionLogRow[]>(INITIAL_PRODUCTION_LOGS);
  const [toast, setToast] = useState<ToastState | null>(null);

  const navigate = (next: RouteId, opts?: { soId?: string; sjId?: string }) => {
    if (opts?.soId) setActiveSoId(opts.soId);
    if (opts?.sjId) setActiveSjId(opts.sjId);
    setRoute(next);
    const url = new URL(window.location.href);
    url.searchParams.set('screen', next);
    if (opts?.sjId) url.searchParams.set('sj', opts.sjId);
    else if (next !== 'surat-jalan-detail') url.searchParams.delete('sj');
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const showToast = (message: string, tone: ToastState['tone'] = 'info') => {
    setToast({ message, tone });
  };

  const clearToast = () => setToast(null);

  const getCustomer = (id: string) => CUSTOMERS.find((c) => c.id === id);
  const getPart = (id: string) => PARTS.find((p) => p.id === id);
  const getLane = (id: string) => LANES.find((l) => l.id === id);
  const getPackRatio = (laneId: string, partId: string) =>
    PACK_CONVERSIONS.find((r) => r.laneId === laneId && r.partId === partId)?.pcsPerPack;

  const getDefaultPrice = (customerId: string, partId: string) =>
    CUSTOMER_PART_PRICES.find((p) => p.customerId === customerId && p.partId === partId)
      ?.unitPrice ?? 0;

  const addSalesOrder = (order: SalesOrder) => {
    setSalesOrders((prev) => [order, ...prev]);
    setActiveSoId(order.id);
  };

  const setSjStatus = (sjId: string, status: SuratJalan['status']) => {
    setSuratJalanList((prev) =>
      prev.map((sj) => {
        if (sj.id !== sjId) return sj;
        const oldStatus = sj.status;
        if (oldStatus === status) return sj;
        const now = formatTimestampNow();
        const isDelivered = status === 'Delivered';
        const nextMutations = isDelivered
          ? sj.stockMutations.map((m) => ({
              ...m,
              status: 'Tercatat' as const,
              timestamp: now,
            }))
          : sj.stockMutations;
        const systemEntry: ChatterEntry = {
          id: `ch-${Date.now()}`,
          kind: 'system',
          author: 'Wahyu Nugroho',
          role: 'Admin Operasional',
          timestamp: now,
          body: isDelivered
            ? 'Konfirmasi pengiriman disimpan. Mutasi stok Gudang FG resmi tercatat.'
            : 'Surat Jalan dicetak untuk dibawa armada pengiriman.',
          fieldChange: {
            field: 'Status Dokumen',
            from: oldStatus,
            to: status,
          },
        };
        return {
          ...sj,
          status,
          deliveredAt: isDelivered ? now : sj.deliveredAt,
          verificationStatus: isDelivered
            ? sj.verificationStatus === 'Menunggu Verifikasi'
              ? 'Matched'
              : sj.verificationStatus
            : sj.verificationStatus,
          stockMutations: nextMutations,
          chatter: [systemEntry, ...sj.chatter],
        };
      }),
    );
  };

  const addSjChatter = (sjId: string, entry: Omit<ChatterEntry, 'id' | 'timestamp'>) => {
    const newEntry: ChatterEntry = {
      ...entry,
      id: `ch-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: formatTimestampNow(),
    };
    setSuratJalanList((prev) =>
      prev.map((sj) =>
        sj.id === sjId ? { ...sj, chatter: [newEntry, ...sj.chatter] } : sj,
      ),
    );
  };

  const updateProductionLog = (
    logId: string,
    patch: Partial<{
      actualPack: number;
      ngPcs: number;
      downtimeMinutes: number;
      downtimeCategory: DowntimeCategory;
      downtimeNote: string;
    }>,
  ) => {
    setProductionLogs((prev) =>
      prev.map((row) => (row.id === logId ? { ...row, ...patch } : row)),
    );
  };

  const value = useMemo<ErpStoreValue>(
    () => ({
      route,
      navigate,
      activeSoId,
      activeSjId,
      customers: CUSTOMERS,
      parts: PARTS,
      lanes: LANES,
      salesOrders,
      suratJalanList,
      invoices: INVOICES,
      productionLogs,
      inventorySnapshots: INVENTORY_SNAPSHOTS,
      toast,
      showToast,
      clearToast,
      getCustomer,
      getPart,
      getLane,
      getPackRatio,
      getDefaultPrice,
      addSalesOrder,
      setSjStatus,
      addSjChatter,
      updateProductionLog,
    }),
    [route, activeSoId, activeSjId, salesOrders, suratJalanList, productionLogs, toast],
  );

  return <ErpStoreContext.Provider value={value}>{children}</ErpStoreContext.Provider>;
}

export function useErpStore(): ErpStoreValue {
  const ctx = useContext(ErpStoreContext);
  if (!ctx) throw new Error('useErpStore must be used inside ErpStoreProvider');
  return ctx;
}
