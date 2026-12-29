import { useState } from 'react';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { Icon } from '../components/atoms/Icon';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog';
import { LabeledField } from '../components/molecules/LabeledField';
import { Pager } from '../components/molecules/Pager';
import { SmartButton } from '../components/molecules/SmartButton';
import { StatusbarChevron } from '../components/molecules/StatusbarChevron';
import { Chatter } from '../components/organisms/Chatter';
import { ControlPanel } from '../components/organisms/ControlPanel';
import { NotebookTabs } from '../components/organisms/NotebookTabs';
import { Sheet } from '../components/organisms/Sheet';
import { useErpStore } from '../context/ErpStoreContext';
import { BadgeTone } from '../types/erp';
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '../utils/format';

export function SuratJalanDetailPage() {
  const {
    suratJalanList,
    activeSjId,
    navigate,
    getCustomer,
    getPart,
    setSjStatus,
    addSjChatter,
    showToast,
  } = useErpStore();

  const [activeTab, setActiveTab] = useState<'items' | 'mutations' | 'history'>('items');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const currentIdx = Math.max(
    0,
    suratJalanList.findIndex((s) => s.id === activeSjId),
  );
  const sj = suratJalanList[currentIdx] ?? suratJalanList[0];
  const customer = getCustomer(sj.customerId);
  const relatedExceptionSj = suratJalanList.find(
    (s) => s.verificationStatus === 'Exception' && s.id !== sj.id,
  );
  const isCurrentException = sj.verificationStatus === 'Exception';

  const verificationTone: BadgeTone =
    sj.verificationStatus === 'Matched'
      ? 'matched'
      : sj.verificationStatus === 'Exception'
        ? 'exception'
        : 'waiting';

  const totalOrder = sj.lines.reduce((s, l) => s + l.qtyOrder, 0);
  const totalShipped = sj.lines.reduce((s, l) => s + l.qtyShipped, 0);
  const totalValue = sj.lines.reduce(
    (s, l) => s + l.qtyShipped * l.unitPriceSnapshot,
    0,
  );

  const handlePrint = () => {
    if (sj.status === 'Draft') {
      setSjStatus(sj.id, 'Printed');
    } else {
      addSjChatter(sj.id, {
        kind: 'log',
        author: 'Wahyu Nugroho',
        role: 'Admin Operasional',
        body: `Cetak ulang dokumen ${sj.number} dilakukan.`,
      });
    }
    showToast(`${sj.number} siap dicetak (format rangkap tiga).`, 'info');
  };

  const handleConfirmDelivered = () => {
    setSjStatus(sj.id, 'Delivered');
    setConfirmOpen(false);
    showToast(
      `${sj.number} dikonfirmasi Delivered. Saldo Gudang FG berkurang ${formatNumber(totalShipped)} PCS.`,
      'matched',
    );
  };

  const goPrev = () => {
    if (currentIdx > 0) navigate('surat-jalan-detail', { sjId: suratJalanList[currentIdx - 1].id });
  };
  const goNext = () => {
    if (currentIdx < suratJalanList.length - 1) {
      navigate('surat-jalan-detail', { sjId: suratJalanList[currentIdx + 1].id });
    }
  };

  return (
    <div className="flex flex-col">
      <ControlPanel
        breadcrumbs={[
          { label: 'Pengiriman', onClick: () => navigate('dashboard') },
          { label: 'Surat Jalan' },
          { label: sj.number },
        ]}
        subtitle={`Ref SO: ${sj.soNumber}`}
        center={
          <div className="flex items-center">
            <SmartButton
              icon="shoppingCart"
              label="Sales Order"
              value={1}
              onClick={() => navigate('sales-orders')}
            />
            <SmartButton
              icon="fileInvoice"
              label="Invoice"
              value={sj.invoiceNumber ? 1 : 0}
              onClick={() =>
                showToast(
                  sj.invoiceNumber
                    ? `Terkait ${sj.invoiceNumber}`
                    : 'Belum masuk invoice (tunggu status Matched).',
                  sj.invoiceNumber ? 'info' : 'exception',
                )
              }
            />
            {relatedExceptionSj ? (
              <SmartButton
                icon="alertCircle"
                label="SJ Exception"
                value={1}
                tone="exception"
                onClick={() =>
                  navigate('surat-jalan-detail', { sjId: relatedExceptionSj.id })
                }
              />
            ) : null}
          </div>
        }
        trailing={
          <Pager
            from={currentIdx + 1}
            to={currentIdx + 1}
            total={suratJalanList.length}
            canPrev={currentIdx > 0}
            canNext={currentIdx < suratJalanList.length - 1}
            onPrev={goPrev}
            onNext={goNext}
          />
        }
      />

      <main className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_390px]">
        {/* Kolom Kiri — Sheet Dokumen */}
        <Sheet
          headerLeft={
            <>
              <Button
                variant={sj.status === 'Printed' ? 'secondary' : 'primary'}
                icon="printer"
                onClick={handlePrint}
              >
                Cetak
              </Button>
              <Button
                variant={sj.status === 'Delivered' ? 'secondary' : 'primary'}
                icon="check"
                disabled={sj.status === 'Delivered'}
                onClick={() => setConfirmOpen(true)}
              >
                Konfirmasi Terkirim
              </Button>
              {sj.status === 'Delivered' ? (
                <span className="ml-1 inline-flex items-center gap-1 text-[12px] text-on-surface-variant">
                  <Icon name="lock" size={16} />
                  <span>Stok sudah terpotong</span>
                </span>
              ) : null}
            </>
          }
          headerRight={
            <StatusbarChevron
              steps={['Draft', 'Printed', 'Delivered']}
              currentStep={sj.status}
              exceptionStep={isCurrentException}
            />
          }
          banner={
            isCurrentException ? (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-error-container/60 px-4 py-2 text-[13px] text-on-error-container">
                <div className="flex items-center gap-2">
                  <Icon name="alertCircle" size={16} className="text-error shrink-0" />
                  <span>
                    <strong>Verifikasi Exception:</strong> {sj.verificationNote}
                  </span>
                </div>
                <Badge tone="exception" label="Penagihan Terblokir" />
              </div>
            ) : relatedExceptionSj ? (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-error-container/35 px-4 py-1.5 text-[12px] text-on-error-container">
                <div className="flex items-center gap-1.5">
                  <Icon name="alertTriangle" size={16} className="text-error shrink-0" />
                  <span>
                    Dokumen pengiriman lain memerlukan perhatian:{' '}
                    <strong className="doc-mono">{relatedExceptionSj.number}</strong>{' '}
                    berstatus <strong>Exception</strong> (melebihi qty PO +120 PCS).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate('surat-jalan-detail', { sjId: relatedExceptionSj.id })
                  }
                  className="font-semibold text-error underline cursor-pointer"
                >
                  Lihat SJ Exception
                </button>
              </div>
            ) : null
          }
        >
          {/* Judul Dokumen + Badge Verifikasi */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/60 pb-3">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="doc-mono text-[26px] font-semibold leading-[32px] text-on-surface">
                {sj.number}
              </h1>
              <Badge tone={verificationTone} label={sj.verificationStatus} />
              {sj.invoiceNumber ? (
                <Badge tone="process" label={`Tagih: ${sj.invoiceNumber}`} />
              ) : null}
            </div>
            <div className="text-[12px] text-on-surface-variant">
              Satu Surat Jalan resmi per pengiriman (F-08)
            </div>
          </div>

          {/* Field Label-Nilai Dua Kolom */}
          <div className="grid grid-cols-1 gap-x-8 gap-y-0.5 md:grid-cols-2">
            <div>
              <LabeledField label="Customer">
                <div className="pt-1 text-[13px]">
                  <div className="font-semibold text-on-surface">{customer?.name ?? '-'}</div>
                  <div className="text-[12px] text-on-surface-variant">
                    {customer?.address}, {customer?.city}
                  </div>
                </div>
              </LabeledField>
              <LabeledField label="Nomor SO">
                <button
                  type="button"
                  onClick={() => navigate('sales-orders')}
                  className="doc-mono erp-link pt-1 text-[13px] font-medium"
                >
                  {sj.soNumber}
                </button>
              </LabeledField>
              <LabeledField label="Tanggal Kirim">
                <div className="tabular-nums pt-1 text-[13px] text-on-surface">
                  {formatDate(sj.shipDate)}
                </div>
              </LabeledField>
              <LabeledField label="Waktu Diterima">
                <div className="tabular-nums pt-1 text-[13px] text-on-surface">
                  {sj.deliveredAt ? formatDateTime(sj.deliveredAt) : 'Menunggu SJ fisik bertandatangan'}
                </div>
              </LabeledField>
            </div>

            <div>
              <LabeledField label="Nomor Kendaraan">
                <div className="doc-mono pt-1 text-[13px] font-medium text-on-surface">
                  {sj.vehicleNumber}
                </div>
              </LabeledField>
              <LabeledField label="Driver">
                <div className="pt-1 text-[13px] text-on-surface">{sj.driverName}</div>
              </LabeledField>
              <LabeledField label="Verifikasi SJ vs PO">
                <div className="flex flex-col items-start gap-1 pt-1">
                  <Badge tone={verificationTone} label={sj.verificationStatus} />
                  {sj.verificationNote ? (
                    <span className="text-[12px] text-on-surface-variant">
                      {sj.verificationNote}
                    </span>
                  ) : null}
                </div>
              </LabeledField>
              <LabeledField label="Dokumen Invoice">
                <div className="pt-1 text-[13px]">
                  {sj.invoiceNumber ? (
                    <span className="doc-mono font-medium text-on-surface">
                      {sj.invoiceNumber}
                    </span>
                  ) : (
                    <span className="text-on-surface-variant">Belum ditagihkan</span>
                  )}
                </div>
              </LabeledField>
            </div>
          </div>

          {/* Notebook Tabs */}
          <NotebookTabs
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as 'items' | 'mutations' | 'history')}
            tabs={[
              { id: 'items', label: 'Detail Barang', count: sj.lines.length },
              { id: 'mutations', label: 'Mutasi Stok', count: sj.stockMutations.length },
              { id: 'history', label: 'Riwayat', count: sj.chatter.length },
            ]}
          >
            {activeTab === 'items' ? (
              <div className="overflow-x-auto rounded-[var(--radius-control)] border border-outline-variant">
                <table className="w-full border-collapse text-[13px] leading-[18px]">
                  <thead>
                    <tr className="h-[34px] border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
                      <th className="px-2.5 text-left">Part</th>
                      <th className="w-[120px] px-2.5 text-left">Lokasi Sumber</th>
                      <th className="w-[95px] px-2.5 text-right">Qty Order</th>
                      <th className="w-[100px] px-2.5 text-right">Kirim Sblm</th>
                      <th className="w-[95px] px-2.5 text-right">Qty SJ Ini</th>
                      <th className="w-[110px] px-2.5 text-right">Kumulatif</th>
                      <th className="w-[130px] px-2.5 text-right">Nilai Baris</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sj.lines.map((line) => {
                      const part = getPart(line.partId);
                      const cumulative = line.qtyCumulativeBefore + line.qtyShipped;
                      const isOver = cumulative > line.qtyOrder;
                      return (
                        <tr
                          key={line.id}
                          className={[
                            'h-[34px] border-b border-outline-variant/70',
                            isOver ? 'bg-error-container/25' : 'hover:bg-[var(--state-surface-hover)]/40',
                          ].join(' ')}
                        >
                          <td className="px-2.5">
                            <span className="doc-mono mr-1.5 font-medium text-on-surface">
                              {part?.code}
                            </span>
                            <span className="text-on-surface-variant">{part?.name}</span>
                          </td>
                          <td className="px-2.5 text-on-surface">{line.sourceLocation}</td>
                          <td className="px-2.5 text-right tabular-nums text-on-surface-variant">
                            {formatNumber(line.qtyOrder)}
                          </td>
                          <td className="px-2.5 text-right tabular-nums text-on-surface-variant">
                            {formatNumber(line.qtyCumulativeBefore)}
                          </td>
                          <td className="px-2.5 text-right tabular-nums font-semibold text-on-surface">
                            {formatNumber(line.qtyShipped)}
                          </td>
                          <td className="px-2.5 text-right tabular-nums">
                            <span className={isOver ? 'font-semibold text-error' : 'text-status-matched font-medium'}>
                              {formatNumber(cumulative)}
                              {isOver ? ` (+${formatNumber(cumulative - line.qtyOrder)})` : ''}
                            </span>
                          </td>
                          <td className="px-2.5 text-right tabular-nums text-on-surface">
                            {formatCurrency(line.qtyShipped * line.unitPriceSnapshot)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="h-[34px] bg-surface-container-low font-semibold text-on-surface">
                      <td colSpan={2} className="px-2.5 text-on-surface-variant">
                        Total Pengiriman ({sj.lines.length} part)
                      </td>
                      <td className="px-2.5 text-right tabular-nums">
                        {formatNumber(totalOrder)}
                      </td>
                      <td className="px-2.5" />
                      <td className="px-2.5 text-right tabular-nums text-primary">
                        {formatNumber(totalShipped)} PCS
                      </td>
                      <td className="px-2.5" />
                      <td className="px-2.5 text-right tabular-nums">
                        {formatCurrency(totalValue)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : activeTab === 'mutations' ? (
              <div className="overflow-x-auto rounded-[var(--radius-control)] border border-outline-variant">
                <table className="w-full border-collapse text-[13px] leading-[18px]">
                  <thead>
                    <tr className="h-[34px] border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
                      <th className="px-2.5 text-left">Waktu</th>
                      <th className="px-2.5 text-left">Part</th>
                      <th className="px-2.5 text-left">Dari Lokasi</th>
                      <th className="px-2.5 text-left">Ke Lokasi</th>
                      <th className="px-2.5 text-right">Qty Mutasi</th>
                      <th className="px-2.5 text-left">Status Ledger</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sj.stockMutations.map((m) => {
                      const part = getPart(m.partId);
                      return (
                        <tr key={m.id} className="h-[34px] border-b border-outline-variant/70">
                          <td className="px-2.5 tabular-nums text-on-surface-variant">{m.timestamp}</td>
                          <td className="px-2.5">
                            <span className="doc-mono mr-1.5 font-medium">{part?.code}</span>
                            <span className="text-on-surface-variant">{part?.name}</span>
                          </td>
                          <td className="px-2.5">{m.sourceLocation}</td>
                          <td className="px-2.5 text-on-surface-variant">{m.destLocation}</td>
                          <td className="px-2.5 text-right tabular-nums font-semibold text-error">
                            {formatNumber(m.qty)} PCS
                          </td>
                          <td className="px-2.5">
                            <Badge
                              tone={m.status === 'Tercatat' ? 'matched' : 'waiting'}
                              label={m.status}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-[var(--radius-control)] border border-outline-variant">
                <table className="w-full border-collapse text-[13px] leading-[18px]">
                  <thead>
                    <tr className="h-[34px] border-b border-outline-variant bg-surface-container-low text-[12px] font-semibold text-on-surface-variant">
                      <th className="w-[155px] px-2.5 text-left">Waktu</th>
                      <th className="w-[160px] px-2.5 text-left">Pengguna</th>
                      <th className="w-[100px] px-2.5 text-left">Jenis</th>
                      <th className="px-2.5 text-left">Ringkasan Perubahan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sj.chatter.map((c) => (
                      <tr key={c.id} className="h-[34px] border-b border-outline-variant/70">
                        <td className="px-2.5 tabular-nums text-on-surface-variant">{c.timestamp}</td>
                        <td className="px-2.5 font-medium text-on-surface">{c.author}</td>
                        <td className="px-2.5 text-on-surface-variant capitalize">{c.kind}</td>
                        <td className="px-2.5 text-on-surface">{c.body}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </NotebookTabs>
        </Sheet>

        {/* Kolom Kanan — Chatter Append-Only */}
        <Chatter
          entries={sj.chatter}
          onAddEntry={(entry) => {
            addSjChatter(sj.id, entry);
            showToast('Entri baru ditambahkan ke riwayat append-only.', 'info');
          }}
        />
      </main>

      <ConfirmDialog
        open={confirmOpen}
        title="Konfirmasi Pengiriman Terkirim"
        description={`Saldo Gudang FG akan berkurang ${formatNumber(totalShipped)} PCS untuk ${sj.number}. Pastikan SJ fisik bertandatangan pelanggan sudah kembali.`}
        confirmLabel="Ya, Konfirmasi Delivered"
        onConfirm={handleConfirmDelivered}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
