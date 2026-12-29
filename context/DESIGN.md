---
name: Nutech ERP
description: Spesifikasi desain final Nutech ERP yang disetujui dan dipakai langsung di prototype kode nutech-ui. Anatomi Odoo 18 tanpa sidebar, disiplin kepadatan IBM Carbon, struktur token peran Material Design 3, identitas plum-maroon industri.
colors:
  primary: "#6d2e46"
  on-primary: "#ffffff"
  primary-container: "#f3dde5"
  on-primary-container: "#471a2c"
  secondary: "#0f5f5c"
  on-secondary: "#ffffff"
  secondary-container: "#d7ecea"
  on-secondary-container: "#083d3b"
  surface: "#ffffff"
  surface-container-low: "#f7f5f4"
  surface-container: "#f0edeb"
  surface-container-high: "#e7e2df"
  on-surface: "#211d1c"
  on-surface-variant: "#5c5552"
  outline: "#8a807c"
  outline-variant: "#d8d2cf"
  error: "#b3261e"
  error-container: "#f9dedc"
  on-error-container: "#5f1410"
  status-draft: "#5c5552"
  status-draft-container: "#ece9e7"
  status-process: "#175cd3"
  status-process-container: "#e3ecfd"
  status-waiting: "#b54708"
  status-waiting-container: "#fef0e0"
  status-matched: "#067647"
  status-matched-container: "#dcf2e6"
  status-exception: "#b3261e"
  status-exception-container: "#f9dedc"
  status-overdue: "#912018"
  status-overdue-container: "#fbe3e0"
typography:
  font-sans: "IBM Plex Sans"
  font-mono: "IBM Plex Mono"
  label: { fontSize: 12px, fontWeight: 500, lineHeight: 16px }
  table-cell: { fontSize: 13px, fontWeight: 400, lineHeight: 18px }
  body: { fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  title: { fontSize: 16px, fontWeight: 600, lineHeight: 22px }
  document-title: { fontSize: 26px, fontWeight: 600, lineHeight: 32px }
rounded:
  control: 4px
  sheet: 6px
  badge: 999px
spacing:
  grid: 4px
  scale: [4px, 8px, 12px, 16px, 20px, 24px, 32px]
  row-height: 34px
  control-height: 32px
  touch-min-height: 40px
  navbar-height: 44px
icons:
  set: "Tabler outline"
  package: "@tabler/icons-react"
  sizes: [16px, 20px]
  stroke: 1.75
---

# DESIGN.md — Nutech ERP (Final Prototype Reference)

Sumber acuan desain final yang dipakai langsung oleh prototype `nutech-ui` (*PT Nutech Pundi Arta*). Seluruh token di dokumen ini diambil langsung dari `src/styles/tokens.css`, `src/styles/index.css`, dan komponen di `src/components/`.

---

## 1. Identitas Visual & Prinsip Keras

- **Karakter:** ERP dokumen pabrik komponen karet/foam — datar, rapat, tenang, operasional.
- **Identitas warna:** Primary plum-maroon `#6d2e46`, sekunder teal gelap `#0f5f5c`, permukaan netral hangat (`#ffffff` hingga `#e7e2df`). Biru (`#175cd3`) hanya dipakai untuk peran status proses (`status-process`), bukan warna brand.
- **Tautan dokumen tenang:** Nomor dokumen clickable (`.erp-link`) memakai warna teks utama `--color-on-surface` (`#211d1c`) dengan underline + warna `--color-primary` saat hover, dan tautan breadcrumb (`.erp-link-breadcrumb`) memakai `--color-on-surface-variant` agar **badge status** tetap menjadi elemen warna paling menonjol di tabel.
- **Larangan:** Tanpa sidebar kiri, tanpa KPI card, tanpa kartu membulat besar, tanpa gradien, tanpa glassmorphism, tanpa ilustrasi dekoratif, tanpa emoji, tanpa bayangan kecuali overlay (dropdown, modal, toast), dan tanpa hex literal di komponen.

---

## 2. Token Warna (`src/styles/tokens.css`)

### Peran Utama & Permukaan

| Token CSS | Nilai | Peran |
| --- | --- | --- |
| `--color-primary` | `#6d2e46` | Aksi utama, tombol primer, tab aktif, batang aktual (di bawah target) |
| `--color-on-primary` | `#ffffff` | Teks/ikon di atas `primary` |
| `--color-primary-container` | `#f3dde5` | State aktif statusbar chevron, filter chip aktif, sorotan baris terpilih |
| `--color-on-primary-container` | `#471a2c` | Teks/ikon di atas `primary-container` |
| `--color-secondary` | `#0f5f5c` | Aksen sekunder, batang chart tercapai/lebih |
| `--color-on-secondary` | `#ffffff` | Teks/ikon di atas `secondary` |
| `--color-secondary-container` | `#d7ecea` | Wadah aksen sekunder (ikon pesan chatter) |
| `--color-on-secondary-container` | `#083d3b` | Teks/ikon di atas `secondary-container` |
| `--color-surface` | `#ffffff` | Permukaan sheet dokumen, navbar, control panel, list view |
| `--color-surface-container-low` | `#f7f5f4` | Latar halaman, header sheet/tabel, sub-bar control panel, field read-only |
| `--color-surface-container` | `#f0edeb` | Step non-aktif statusbar chevron, input disabled, footer pivot |
| `--color-surface-container-high` | `#e7e2df` | Skeleton loading |
| `--color-on-surface` | `#211d1c` | Teks utama & tautan dokumen default |
| `--color-on-surface-variant` | `#5c5552` | Label field, teks sekunder, ikon netral |
| `--color-outline` | `#8a807c` | Border hover input/select, border checkbox |
| `--color-outline-variant` | `#d8d2cf` | Divider hairline, border sheet, border sel pivot, gridline chart |
| `--color-error` | `#b3261e` | Aksi danger, error validasi, nilai selisih/minus kritis |
| `--color-error-container` | `#f9dedc` | Latar banner exception, error input tint, smart button exception |
| `--color-on-error-container` | `#5f1410` | Teks di atas `error-container` |

### Status Dokumen (Selalu Berlabel Teks)

| Peran Status | Teks / Border Token | Nilai | Container Token | Nilai | Contoh Pemakaian |
| --- | --- | --- | --- | --- | --- |
| `draft` | `--color-status-draft` | `#5c5552` | `--color-status-draft-container` | `#ece9e7` | Draft, Belum Mulai, Belum Kirim, Belum Ditagih |
| `process` | `--color-status-process` | `#175cd3` | `--color-status-process-container` | `#e3ecfd` | Siap FG, Parsial, Sebagian, Tagih Invoice |
| `waiting` | `--color-status-waiting` | `#b54708` | `--color-status-waiting-container` | `#fef0e0` | Urgent, Produksi, Printed, Menunggu Verifikasi |
| `matched` | `--color-status-matched` | `#067647` | `--color-status-matched-container` | `#dcf2e6` | Matched, Selesai, Terkirim, Lunas, Aman |
| `exception` | `--color-status-exception` | `#b3261e` | `--color-status-exception-container` | `#f9dedc` | Exception, Terblokir, Di Bawah Min, Gap Defisit |
| `overdue` | `--color-status-overdue` | `#912018` | `--color-status-overdue-container` | `#fbe3e0` | Overdue (melewati jatuh tempo) |

### State Layer Overlay (`color-mix`)

- Opacity token: `--state-hover-opacity: 8%`, `--state-focus-opacity: 10%`, `--state-pressed-opacity: 12%`.
- Fokus keyboard global (`:focus-visible`): `outline: 2px solid var(--color-primary); outline-offset: 1px`.
- Derived tokens di `tokens.css`: `--state-primary-hover`, `--state-primary-active`, `--state-surface-hover`, `--state-surface-focus`, `--state-surface-active`, `--state-primary-tint-hover`, `--state-primary-tint-active`, `--state-secondary-hover`, `--state-danger-hover`, `--state-danger-active`.

---

## 3. Tipografi, Angka, Tanggal & Ikon

- **Font UI:** `--font-sans: "IBM Plex Sans", ui-sans-serif, sans-serif` (Google Fonts: 400, 500, 600, 700).
- **Font Dokumen / Kode / Angka Chart:** `--font-mono: "IBM Plex Mono", ui-monospace, monospace` (Google Fonts: 400, 500, 600) lewat class `.doc-mono`.
- **Skala tipografi:**
  - `--text-label`: `12px` / `16px` (`font-weight: 500`) — label field, header tabel, chip, statusbar chevron.
  - `--text-table`: `13px` / `18px` (`font-weight: 400`) — isi sel tabel, kontrol input/button standar, chatter.
  - `--text-body`: `14px` / `20px` (`font-weight: 400`) — body dasar, judul panel.
  - `--text-title`: `16px` / `22px` (`font-weight: 600`) — judul dialog.
  - `--text-document-title`: `26px` / `32px` (`font-weight: 600`) — judul nomor dokumen besar di dalam `Sheet`.
- **Angka:** Semua angka memakai `.tabular-nums` (`font-variant-numeric: tabular-nums`) dan rata kanan pada kolom tabel & matriks pivot.
- **Format tanggal Indonesia konsisten (seluruh layar):**
  - Tampilan tanggal: `29 Des 2026` (`formatDate`).
  - Tampilan tanggal & waktu: `20 Des 2026, 14:40` (`formatDateTime`).
  - Input tanggal: teks terkontrol `dd/mm/yyyy` (`29/12/2026`) dengan helper `formatDateInput` / `parseDateInput`, ikon `calendar`, dan validasi inline.
- **Ikon:** Satu set saja — **Tabler Icons outline** (`@tabler/icons-react`), `stroke={1.75}`, ukuran `16px` (default kontrol/tabel/navbar) dan `20px` (smart button/empty state), dibungkus oleh atom `Icon.tsx`.

---

## 4. Radius, Spacing, Kepadatan & Elevasi

- **Radius (nol nilai di luar 3 token ini; elemen grafik/swatch memakai `0px` / `rounded-none`):**
  - `--radius-control: 4px` — tombol, input, select, checkbox, facet chip, smart button, pager, view switcher, counter tab, toast, sudut atas tab.
  - `--radius-sheet: 6px` — sheet dokumen, panel chart, panel pivot, chatter, dialog konfirmasi.
  - `--radius-badge: 999px` — **hanya** untuk badge status (`Badge.tsx` & indikator status di navbar).
- **Spacing grid `4px`:** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`.
- **Kepadatan operasional:**
  - `--navbar-height: 44px`
  - Control panel `min-h-[52px]`
  - `--row-height: 34px` (header & baris tabel rapat, footer `36px`)
  - `--control-height: 32px` (varian kecil `sm`: `28px`, input tabel `compact`: `26px`)
  - `--touch-min-height: 40px` (lebar/target minimum aksi primer)
- **Elevasi:** Permukaan utama datar dengan border hairline `1px solid var(--color-outline-variant)`. Bayangan hanya lewat `--shadow-overlay: 0 4px 12px color-mix(in srgb, var(--color-on-surface) 12%, transparent)` pada modal (`ConfirmDialog`), tooltip chart, dan `Toast`.

---

## 5. Anatomi Layar (Odoo 18 Tanpa Sidebar)

1. **Global Shell (`Navbar`):** Satu baris tipis `44px` sticky di atas (`bg-surface`, bottom hairline), navigasi modul datar (`Dashboard`, `Sales Order`, `Buat SO`, `Surat Jalan`, `Produksi`), indikator status `Exception` & `Overdue`, identitas perusahaan & role aktif di kanan.
2. **Control Panel (`ControlPanel`):** Satu baris di bawah navbar: kiri berisi tombol aksi & breadcrumb 2 baris, tengah berisi search bar dengan `FacetChip` (untuk list/laporan) atau deretan `SmartButton` berangka (untuk detail dokumen), kanan berisi `Pager`, `PermissionNotice`, dan `ViewSwitcher`.
3. **Dashboard Manajemen (`DashboardPage` — read-only):**
   - Strip ringkasan angka datar menyatu langsung di bawah `ControlPanel` (`border-b bg-surface-container-low`, bukan KPI card).
   - Panel `FlatComparisonChart` (tinggi `192px`, batang `rx={0}` lebar hingga `44px`, garis grid hairline, label nilai tabular langsung di atas setiap batang) berdampingan dengan tabel Saldo Stok Kritis & Utama.
   - Daftar Perhatian (`Exception`, `Overdue`, `SJ Belum Delivered`, `SO Urgent`) yang bisa diklik langsung ke dokumennya.
   - `PivotMatrix` Lane × Tanggal dengan expand/collapse lane → part dan switcher ukuran (`Aktual PCS`, `Gap PCS`, `NG PCS`, `Downtime`).
4. **Daftar Sales Order (`SalesOrderListPage`):**
   - Bar filter cepat di bawah `ControlPanel`, diikuti permukaan list putih penuh (`flex-1 bg-surface`) mengisi tinggi viewport tanpa pembungkus kartu luar.
   - `DataTable` ber-checkbox, header sortable, 3 kolom badge status terpisah (`Produksi`, `Pengiriman`, `Penagihan`), baris `Exception + Terblokir`, baris `Overdue`, dan footer total berborder hairline bawah.
5. **Form & Detail Dokumen (`SalesOrderFormPage`, `SuratJalanDetailPage`):**
   - `Sheet` datar (`--radius-sheet: 6px`): header aksi kiri + `StatusbarChevron` kanan, banner peringatan exception bila relevan, judul dokumen besar `26px` `IBM Plex Mono` + badge status, grid field label-nilai 2 kolom (`LabeledField`), `NotebookTabs`, tabel line item rapat + footer total.
   - Pada Detail Surat Jalan: split desktop 2 kolom (`1fr` dokumen + `390px` `Chatter` kanan append-only berisi `Kirim pesan`, `Catat log`, `Aktivitas`, dan log perubahan field).
6. **Laporan Produksi Harian (`ProductionReportPage`):**
   - `ControlPanel` dengan facet `Tanggal` & `Lane` + `PermissionNotice` (`Target SPK terkunci — khusus PPIC`).
   - Tabel editable rapat (input `Aktual Pack` × rasio lane-part → `Aktual PCS`, `Gap = Target − Aktual` non-cascade, `NG PCS`, `DT (mnt)`, dropdown `Kategori Downtime`) diikuti `PivotMatrix` reaktif di bawahnya.

---

## 6. Pola Komponen Prototype (`src/components/`)

| Layer | Komponen (Satu File Satu Komponen) | Catatan Pola Implementasi |
| --- | --- | --- |
| **Atoms** | `Icon`, `Button`, `Input`, `Select`, `Badge`, `Checkbox`, `Skeleton`, `Toast` | `Button` (`primary`/`secondary`/`ghost`/`danger`, `loading`, `disabled`); `Badge` rapat (`px-1.5 py-[1px] text-[11px]`, 6 tone status); `Input`/`Select` punya mode `compact` untuk tabel dan state `hasError`/`disabled`/`readOnly`. |
| **Molecules** | `LabeledField`, `FacetChip`, `SmartButton`, `StatusbarChevron`, `Pager`, `ViewSwitcher`, `EmptyState`, `PermissionNotice`, `ConfirmDialog` | `LabeledField` grid `150px 1fr` dengan dukungan `required`, `locked` (`no-permission`), `hint`, `error` inline; `StatusbarChevron` via CSS `.chevron-step` (`--done`, `--active`, `--exception`); `SmartButton` `42px` bergabung horizontal dengan `-ml-px`. |
| **Organisms** | `Navbar`, `ControlPanel`, `Sheet`, `NotebookTabs`, `DataTable`, `Chatter`, `FlatComparisonChart`, `PivotMatrix` | Halaman (`src/pages/*`) hanya menyusun organisme dan state dari `ErpStoreContext`, memudahkan port ulang ke Laravel Filament. |

### Cakupan 9 State Wajib

- `default`, `hover` (8%), `focus` (10% + ring terlihat), `active` (12%), `disabled`, `loading` (`Skeleton` & spinner `Button`), `error` (validasi inline form), `empty` (`EmptyState` dengan aksi reset filter), `no-permission` (`PermissionNotice` read-only manajemen & kolom Target SPK terkunci khusus PPIC).
- **Aksesibilitas:** Kontras WCAG AA, fokus keyboard terlihat (`:focus-visible`), status tidak hanya dibedakan warna (selalu ada label teks), atribut ARIA (`role="tablist"`, `role="dialog"`, `aria-current`, `aria-invalid`).
