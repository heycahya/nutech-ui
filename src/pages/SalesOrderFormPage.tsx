import { useMemo, useState } from 'react';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { Icon } from '../components/atoms/Icon';
import { Input } from '../components/atoms/Input';
import { Select } from '../components/atoms/Select';
import { LabeledField } from '../components/molecules/LabeledField';
import { StatusbarChevron } from '../components/molecules/StatusbarChevron';
import { ControlPanel } from '../components/organisms/ControlPanel';
import { NotebookTabs } from '../components/organisms/NotebookTabs';
import { Sheet } from '../components/organisms/Sheet';
import { useErpStore } from '../context/ErpStoreContext';
import { OrderType, SalesOrder, SoDocStatus } from '../types/erp';
import {
  formatCurrency,
  formatDate,
  formatDateInput,
  formatNumber,
  parseDateInput,
} from '../utils/format';

interface DraftLine {
  id: string;
  partId: string;
  qtyOrder: number;
  qtyDelivered: number;
  unitPriceSnapshot: number;
  masterPriceHint: number;
}

export function SalesOrderFormPage() {
  const {
    customers,
    parts,
    getCustomer,
    getDefaultPrice,
    addSalesOrder,
    navigate,
    showToast,
  } = useErpStore();

  const [docStatus, setDocStatus] = useState<SoDocStatus>('Draft');
  const [customerId, setCustomerId] = useState<string>('cust-kso');
  // Kosong sengaja untuk menampilkan state error validasi contoh secara langsung
  const [customerPoNumber, setCustomerPoNumber] = useState<string>('');
  const [orderType, setOrderType] = useState<OrderType>('Urgent');
  const [orderDateInput, setOrderDateInput] = useState<string>(
    formatDateInput('2026-12-29'),
  );
  const [needDateInput, setNeedDateInput] = useState<string>(
    formatDateInput('2027-01-06'),
  );
  const [salesperson, setSalesperson] = useState<string>('Nadia Kusuma');
  const [notes, setNotes] = useState<string>(
    'Pengiriman bertahap ke Gudang Gate 2; sertakan dokumen SJ rangkap tiga.',
  );
  const [activeTab, setActiveTab] = useState<string>('lines');
  const [saving, setSaving] = useState<boolean>(false);

  const [lines, setLines] = useState<DraftLine[]>([
    {
      id: 'dl-1',
      partId: 'part-epdm-104',
      qtyOrder: 3000,
      qtyDelivered: 600,
      unitPriceSnapshot: 4850,
      masterPriceHint: 4850,
    },
    {
      id: 'dl-2',
      partId: 'part-epdm-118',
      qtyOrder: 1500,
      qtyDelivered: 0,
      unitPriceSnapshot: 6150,
      masterPriceHint: 6200,
    },
  ]);

  const customer = getCustomer(customerId);
  const parsedOrderDate = parseDateInput(orderDateInput);
  const parsedNeedDate = parseDateInput(needDateInput);
  const orderDateError = parsedOrderDate
    ? undefined
    : 'Gunakan format tanggal dd/mm/yyyy (contoh: 29/12/2026).';
  const needDateError = parsedNeedDate
    ? undefined
    : 'Gunakan format tanggal dd/mm/yyyy (contoh: 06/01/2027).';
  const poError =
    customerPoNumber.trim().length === 0
      ? 'Nomor PO Pelanggan wajib diisi sebelum konfirmasi Sales Order.'
      : undefined;

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.qtyOrder * l.unitPriceSnapshot, 0),
    [lines],
  );
  const totalQty = lines.reduce((sum, l) => sum + l.qtyOrder, 0);
  const totalDelivered = lines.reduce((sum, l) => sum + l.qtyDelivered, 0);
  const totalRemaining = totalQty - totalDelivered;

  const handleCustomerChange = (nextCustomerId: string) => {
    setCustomerId(nextCustomerId);
    setLines((prev) =>
      prev.map((l) => {
        const master = getDefaultPrice(nextCustomerId, l.partId);
        return {
          ...l,
          masterPriceHint: master,
          unitPriceSnapshot: master > 0 ? master : l.unitPriceSnapshot,
        };
      }),
    );
  };

  const handlePartChange = (lineId: string, nextPartId: string) => {
    const master = getDefaultPrice(customerId, nextPartId);
    setLines((prev) =>
      prev.map((l) =>
        l.id === lineId
          ? {
              ...l,
              partId: nextPartId,
              masterPriceHint: master,
              unitPriceSnapshot: master > 0 ? master : 0,
            }
          : l,
      ),
    );
  };

  const handleAddLine = () => {
    const fallbackPart = parts[0];
    const master = getDefaultPrice(customerId, fallbackPart.id);
    setLines((prev) => [
      ...prev,
      {
        id: `dl-${Date.now()}`,
        partId: fallbackPart.id,
        qtyOrder: 1000,
        qtyDelivered: 0,
        unitPriceSnapshot: master,
        masterPriceHint: master,
      },
    ]);
  };

  const handleRemoveLine = (lineId: string) => {
    setLines((prev) => prev.filter((l) => l.id !== lineId));
  };

  const handleSave = (targetStatus: SoDocStatus) => {
    if ((poError || orderDateError || needDateError) && targetStatus !== 'Draft') {
      showToast('Periksa Nomor PO Pelanggan dan format tanggal dd/mm/yyyy.', 'exception');
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      const nextNum = `SO-202612-0049`;
      const newOrder: SalesOrder = {
        id: `so-${Date.now()}`,
        number: nextNum,
        customerId,
        customerPoNumber: customerPoNumber.trim() || 'PO-DRAFT-0049',
        orderDate: parsedOrderDate ?? '2026-12-29',
        needDate: parsedNeedDate ?? '2027-01-06',
        type: orderType,
        docStatus: targetStatus,
        productionStatus: targetStatus === 'Draft' ? 'Belum Mulai' : 'Produksi',
        deliveryStatus: 'Belum Kirim',
        billingStatus: 'Belum Ditagih',
        salesperson,
        notes,
        lines: lines.map((l) => ({
          id: l.id,
          partId: l.partId,
          qtyOrder: l.qtyOrder,
          qtyDelivered: l.qtyDelivered,
          qtyInvoiced: 0,
          unitPriceSnapshot: l.unitPriceSnapshot,
        })),
      };
      addSalesOrder(newOrder);
      setDocStatus(targetStatus);
      setSaving(false);
      showToast(
        `${nextNum} disimpan dengan status ${targetStatus}.`,
        'matched',
      );
      navigate('sales-orders');
    }, 350);
  };

  return (
    <div className="flex flex-col">
      <ControlPanel
        breadcrumbs={[
          { label: 'Sales', onClick: () => navigate('dashboard') },
          { label: 'Sales Order', onClick: () => navigate('sales-orders') },
          { label: 'Baru (SO-202612-0049)' },
        ]}
        subtitle="Harga satuan disalin sebagai snapshot saat SO disimpan (F-01)."
        leadingActions={
          <Button
            variant="secondary"
            icon="chevronLeft"
            onClick={() => navigate('sales-orders')}
          >
            Daftar SO
          </Button>
        }
      />

      <main className="mx-auto w-full max-w-[1220px] p-4">
        <Sheet
          headerLeft={
            <>
              <Button
                variant="primary"
                icon="check"
                loading={saving}
                disabled={docStatus === 'Selesai'}
                onClick={() => handleSave('Terkonfirmasi')}
              >
                Konfirmasi SO
              </Button>
              <Button
                variant="secondary"
                icon="save"
                disabled={saving}
                onClick={() => handleSave('Draft')}
              >
                Simpan Draft
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('sales-orders')}
              >
                Batal
              </Button>
            </>
          }
          headerRight={
            <StatusbarChevron
              steps={['Draft', 'Terkonfirmasi', 'Selesai']}
              currentStep={docStatus}
            />
          }
        >
          {/* Judul Dokumen */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-3">
              <h1 className="doc-mono text-[26px] font-semibold leading-[32px] text-on-surface">
                SO-202612-0049
              </h1>
              <Badge
                tone={orderType === 'Urgent' ? 'waiting' : 'draft'}
                label={orderType}
              />
            </div>
            <div className="text-[12px] text-on-surface-variant">
              Penomoran otomatis · tidak dapat diubah manual
            </div>
          </div>

          {/* Field Label-Nilai Dua Kolom */}
          <div className="grid grid-cols-1 gap-x-10 gap-y-1 md:grid-cols-2">
            <div>
              <LabeledField label="Customer" required>
                <Select
                  value={customerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                {customer ? (
                  <p className="mt-1 text-[12px] text-on-surface-variant">
                    {customer.address}, {customer.city} · PIC: {customer.picName}
                  </p>
                ) : null}
              </LabeledField>

              <LabeledField
                label="Nomor PO Pelanggan"
                required
                error={poError}
              >
                <Input
                  mono
                  value={customerPoNumber}
                  hasError={Boolean(poError)}
                  placeholder="Contoh: PO-KSO-9012"
                  onChange={(e) => setCustomerPoNumber(e.target.value)}
                />
              </LabeledField>

              <LabeledField label="Tipe Pesanan" required>
                <Select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as OrderType)}
                >
                  <option value="Rutin">Rutin</option>
                  <option value="Urgent">Urgent</option>
                </Select>
              </LabeledField>
            </div>

            <div>
              <LabeledField
                label="Tanggal Order"
                required
                error={orderDateError}
                hint={parsedOrderDate ? formatDate(parsedOrderDate) : undefined}
              >
                <div className="relative">
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    tabular
                    placeholder="dd/mm/yyyy"
                    hasError={Boolean(orderDateError)}
                    value={orderDateInput}
                    onChange={(e) => setOrderDateInput(e.target.value)}
                    className="pr-8"
                  />
                  <Icon
                    name="calendar"
                    size={16}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant"
                  />
                </div>
              </LabeledField>

              <LabeledField
                label="Need Date"
                required
                error={needDateError}
                hint={parsedNeedDate ? formatDate(parsedNeedDate) : undefined}
              >
                <div className="relative">
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    tabular
                    placeholder="dd/mm/yyyy"
                    hasError={Boolean(needDateError)}
                    value={needDateInput}
                    onChange={(e) => setNeedDateInput(e.target.value)}
                    className="pr-8"
                  />
                  <Icon
                    name="calendar"
                    size={16}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant"
                  />
                </div>
              </LabeledField>

              <LabeledField label="Termin Pembayaran" locked hint="Mengikuti master customer (default 30 hari).">
                <Input
                  readOnly
                  value={`${customer?.paymentTermDays ?? 30} hari kalender`}
                />
              </LabeledField>

              <LabeledField label="Salesperson">
                <Input
                  value={salesperson}
                  onChange={(e) => setSalesperson(e.target.value)}
                />
              </LabeledField>
            </div>
          </div>

          {/* Notebook Tabs */}
          <NotebookTabs
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'lines', label: 'Detail Barang (Line Item)', count: lines.length },
              { id: 'notes', label: 'Catatan & Pengiriman' },
            ]}
          >
            {activeTab === 'lines' ? (
              <div>
                <div className="overflow-x-auto rounded-[var(--radius-control)] border border-outline-variant">
                  <table className="w-full border-collapse text-[13px] leading-[18px]">
                    <thead>
                      <tr className="h-[34px] border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
                        <th className="min-w-[260px] px-2.5 text-left">Part</th>
                        <th className="w-[100px] px-2.5 text-right">Qty Order</th>
                        <th className="w-[95px] px-2.5 text-right">Terkirim</th>
                        <th className="w-[115px] px-2.5 text-right">Sisa Belum Kirim</th>
                        <th className="w-[70px] px-2.5 text-left">Satuan</th>
                        <th className="w-[145px] px-2.5 text-right">Harga Snapshot (Rp)</th>
                        <th className="w-[140px] px-2.5 text-right">Subtotal</th>
                        <th className="w-10 px-2 text-center" aria-label="Aksi" />
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line) => {
                        const part = parts.find((p) => p.id === line.partId);
                        const remaining = Math.max(0, line.qtyOrder - line.qtyDelivered);
                        const lineSub = line.qtyOrder * line.unitPriceSnapshot;
                        const overridden =
                          line.masterPriceHint > 0 &&
                          line.unitPriceSnapshot !== line.masterPriceHint;
                        return (
                          <tr
                            key={line.id}
                            className="h-[38px] border-b border-outline-variant/70 hover:bg-[var(--state-surface-hover)]/40 align-top"
                          >
                            <td className="px-2 py-1.5">
                              <Select
                                compact
                                value={line.partId}
                                onChange={(e) => handlePartChange(line.id, e.target.value)}
                              >
                                {parts.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.code} — {p.name}
                                  </option>
                                ))}
                              </Select>
                            </td>
                            <td className="px-2 py-1.5">
                              <Input
                                compact
                                tabular
                                type="number"
                                min={1}
                                value={line.qtyOrder}
                                className="text-right"
                                onChange={(e) =>
                                  setLines((prev) =>
                                    prev.map((l) =>
                                      l.id === line.id
                                        ? { ...l, qtyOrder: Math.max(0, Number(e.target.value) || 0) }
                                        : l,
                                    ),
                                  )
                                }
                              />
                            </td>
                            <td className="px-2.5 pt-2.5 text-right tabular-nums text-on-surface-variant">
                              {formatNumber(line.qtyDelivered)}
                            </td>
                            <td className="px-2.5 pt-2.5 text-right tabular-nums font-semibold text-status-process">
                              {formatNumber(remaining)}
                            </td>
                            <td className="px-2.5 pt-2.5 text-on-surface-variant">
                              {part?.uom ?? 'PCS'}
                            </td>
                            <td className="px-2 py-1.5">
                              <div className="flex flex-col items-end">
                                <Input
                                  compact
                                  tabular
                                  type="number"
                                  min={0}
                                  value={line.unitPriceSnapshot}
                                  className="text-right"
                                  onChange={(e) =>
                                    setLines((prev) =>
                                      prev.map((l) =>
                                        l.id === line.id
                                          ? {
                                              ...l,
                                              unitPriceSnapshot: Math.max(
                                                0,
                                                Number(e.target.value) || 0,
                                              ),
                                            }
                                          : l,
                                      ),
                                    )
                                  }
                                />
                                {overridden ? (
                                  <span className="mt-0.5 text-[11px] text-status-waiting whitespace-nowrap">
                                    Override (master {formatNumber(line.masterPriceHint)})
                                  </span>
                                ) : null}
                              </div>
                            </td>
                            <td className="px-2.5 pt-2.5 text-right tabular-nums font-medium text-on-surface whitespace-nowrap">
                              {formatCurrency(lineSub)}
                            </td>
                            <td className="px-2 pt-1.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveLine(line.id)}
                                disabled={lines.length === 1}
                                aria-label="Hapus baris"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] text-on-surface-variant hover:bg-error-container hover:text-error disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <Icon name="trash" size={16} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="h-[34px] bg-surface-container-low text-[13px] font-semibold">
                        <td className="px-2.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            icon="plus"
                            onClick={handleAddLine}
                            className="text-primary"
                          >
                            Tambah baris
                          </Button>
                        </td>
                        <td className="px-2.5 text-right tabular-nums">
                          {formatNumber(totalQty)}
                        </td>
                        <td className="px-2.5 text-right tabular-nums text-on-surface-variant">
                          {formatNumber(totalDelivered)}
                        </td>
                        <td className="px-2.5 text-right tabular-nums text-status-process">
                          {formatNumber(totalRemaining)}
                        </td>
                        <td className="px-2.5 text-on-surface-variant font-normal">PCS</td>
                        <td className="px-2.5 text-right text-on-surface-variant font-normal">
                          Total Baris
                        </td>
                        <td className="px-2.5 text-right tabular-nums">
                          {formatCurrency(subtotal)}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Ringkasan Total Kanan Bawah ala Odoo 18 */}
                <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-md text-[12px] text-on-surface-variant">
                    <p className="font-medium text-on-surface">Catatan Harga Snapshot:</p>
                    <p className="mt-0.5">
                      Nilai harga satuan tersimpan pada baris dokumen. Perubahan master
                      harga customer-part di masa depan tidak mengubah SO yang sudah dibuat.
                    </p>
                  </div>

                  <div className="w-full max-w-[300px] border-t border-outline-variant pt-2 text-[13px]">
                    <div className="flex items-center justify-between py-1">
                      <span className="text-on-surface-variant">Subtotal</span>
                      <span className="tabular-nums font-medium text-on-surface">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1">
                      <span className="text-on-surface-variant">Pajak (default 0%)</span>
                      <span className="tabular-nums text-on-surface-variant">
                        {formatCurrency(0)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between border-t border-outline-variant pt-2 text-[15px] font-semibold">
                      <span className="text-on-surface">Total Order</span>
                      <span className="tabular-nums text-primary">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-xl">
                <LabeledField label="Catatan Internal">
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-[var(--radius-control)] border border-outline-variant bg-surface p-2.5 text-[13px] text-on-surface focus:border-primary"
                  />
                </LabeledField>
              </div>
            )}
          </NotebookTabs>
        </Sheet>
      </main>
    </div>
  );
}
