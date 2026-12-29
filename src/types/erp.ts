export type RouteId =
  | 'dashboard'
  | 'sales-orders'
  | 'sales-order-form'
  | 'surat-jalan-detail'
  | 'production-report';

export type BadgeTone =
  | 'draft'
  | 'process'
  | 'waiting'
  | 'matched'
  | 'exception'
  | 'overdue';

export type OrderType = 'Rutin' | 'Urgent';

export type SoDocStatus = 'Draft' | 'Terkonfirmasi' | 'Selesai';
export type ProductionStatus = 'Belum Mulai' | 'Produksi' | 'Siap FG' | 'Selesai';
export type DeliveryStatus = 'Belum Kirim' | 'Parsial' | 'Terkirim' | 'Exception';
export type BillingStatus =
  | 'Belum Ditagih'
  | 'Sebagian'
  | 'Lunas'
  | 'Terblokir'
  | 'Overdue';

export type SjStatus = 'Draft' | 'Printed' | 'Delivered';
export type SjVerificationStatus = 'Menunggu Verifikasi' | 'Matched' | 'Exception';

export type DowntimeCategory =
  | 'Tidak ada'
  | 'Dies changeover'
  | 'Blade sharpening'
  | 'Machine repair'
  | 'Power outage'
  | 'Lainnya';

export interface Customer {
  id: string;
  name: string;
  address: string;
  city: string;
  paymentTermDays: number;
  picName: string;
  phone: string;
}

export interface Part {
  id: string;
  code: string;
  name: string;
  materialGroup: string;
  uom: 'PCS';
  defaultLaneId: string;
}

export interface Lane {
  id: string;
  code: string;
  name: string;
  spkNumber: string;
  supervisor: string;
}

export interface PackConversion {
  laneId: string;
  partId: string;
  pcsPerPack: number;
}

export interface CustomerPartPrice {
  customerId: string;
  partId: string;
  unitPrice: number;
}

export interface SalesOrderLine {
  id: string;
  partId: string;
  qtyOrder: number;
  qtyDelivered: number;
  qtyInvoiced: number;
  unitPriceSnapshot: number;
}

export interface SalesOrder {
  id: string;
  number: string;
  customerId: string;
  customerPoNumber: string;
  orderDate: string;
  needDate: string;
  type: OrderType;
  docStatus: SoDocStatus;
  productionStatus: ProductionStatus;
  deliveryStatus: DeliveryStatus;
  billingStatus: BillingStatus;
  blockedReason?: string;
  overdueDays?: number;
  salesperson: string;
  notes: string;
  lines: SalesOrderLine[];
}

export interface SuratJalanLine {
  id: string;
  soLineId: string;
  partId: string;
  qtyOrder: number;
  qtyCumulativeBefore: number;
  qtyShipped: number;
  sourceLocation: string;
  unitPriceSnapshot: number;
}

export interface StockMutation {
  id: string;
  timestamp: string;
  partId: string;
  sourceLocation: string;
  destLocation: string;
  qty: number;
  status: 'Menunggu' | 'Tercatat';
  reference: string;
}

export interface ChatterEntry {
  id: string;
  kind: 'message' | 'log' | 'activity' | 'system';
  author: string;
  role: string;
  timestamp: string;
  body: string;
  fieldChange?: {
    field: string;
    from: string;
    to: string;
  };
  dueDate?: string;
}

export interface InvoiceSummary {
  id: string;
  number: string;
  customerId: string;
  soNumbers: string[];
  sjNumbers: string[];
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxRate: number;
  total: number;
  paidAmount: number;
  status: 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue';
}

export interface SuratJalan {
  id: string;
  number: string;
  soId: string;
  soNumber: string;
  customerId: string;
  shipDate: string;
  deliveredAt?: string;
  vehicleNumber: string;
  driverName: string;
  status: SjStatus;
  verificationStatus: SjVerificationStatus;
  verificationNote?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  relatedSjNumber?: string;
  lines: SuratJalanLine[];
  stockMutations: StockMutation[];
  chatter: ChatterEntry[];
}

export interface ProductionLogRow {
  id: string;
  date: string;
  laneId: string;
  spkNumber: string;
  partId: string;
  targetPcs: number;
  actualPack: number;
  pcsPerPackSnapshot: number;
  ngPcs: number;
  downtimeMinutes: number;
  downtimeCategory: DowntimeCategory;
  downtimeNote: string;
  qcRef: string;
}

export interface InventorySnapshot {
  category: 'Barang Jadi (FG)' | 'Bahan Baku';
  location: string;
  itemCode: string;
  itemName: string;
  onHand: number;
  uom: string;
  minStock: number;
}
