# Komponen UI, Perangkat, dan Tema

Panduan untuk mengubah tampilan dan menambah komponen. Semua komponen bersama ada di
`src/components/<level>/<Nama>.tsx` (satu file per komponen, tanpa sub-folder) dan di-import dari
`@/components/<level>`.

## 1. Tiga perangkat: mobile, tablet, desktop

Semua layout ditulis **mobile dulu**, lalu ditimpa untuk layar yang lebih besar:

| Perangkat | Lebar | Prefix class | Contoh |
| --- | --- | --- | --- |
| Mobile (HP) | < 768px | tanpa prefix | `grid-cols-1` |
| Tablet | ≥ 768px | `tablet:` | `tablet:grid-cols-2` |
| Desktop / laptop | ≥ 1024px | `desktop:` | `desktop:grid-cols-4` |

Hanya di bawah ukuran tertentu: `max-tablet:` (mobile saja), `max-desktop:` (mobile + tablet).

```tsx
// 1 kolom di HP, 2 di tablet, 4 di laptop
<div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">…</div>

// Tombol lebar penuh di HP, lebar otomatis mulai tablet
<div className="flex flex-col gap-3 tablet:flex-row">…</div>
```

Prefix bawaan Tailwind (`sm:`, `md:`, `lg:`, `xl:`) **sengaja dimatikan** supaya seluruh kode memakai
tiga nama perangkat yang sama. Ukurannya didefinisikan di dua tempat yang harus selalu sama:

- CSS: `src/app/globals.css` (`--breakpoint-tablet`, `--breakpoint-desktop`)
- TypeScript: `src/config/ui.ts` (`DEVICE_MIN_WIDTH`)

### Menampilkan sesuatu hanya di perangkat tertentu

| Cara | Kapan | Contoh |
| --- | --- | --- |
| Class CSS | Pilihan utama untuk **tampilan** (tanpa JavaScript, tanpa kedip) | `hidden desktop:block` |
| `<Show on=…>` | Blok yang hanya tampil di perangkat tertentu, mudah dibaca | `<Show on="mobile">…</Show>`, `<Show on={['tablet', 'desktop']}>…</Show>` |
| `useDevice()` | Hanya bila **perilaku** berbeda (mis. jumlah data yang dimuat) | `const device = useDevice(); // 'mobile' \| 'tablet' \| 'desktop'` |

### Perilaku komponen per perangkat

| Komponen | Mobile | Tablet | Desktop |
| --- | --- | --- | --- |
| `DashboardTemplate` | Sidebar jadi laci (tombol ☰) | Sidebar jadi laci | Sidebar tetap di kiri |
| `PublicTemplate` | Menu, tema & bahasa di panel samping | Tema & bahasa di header, menu di panel | Menu horizontal lengkap |
| `AuthTemplate` | Form lebar penuh | Form di dalam kartu | Layar terbagi: panel brand + form |
| `DataTable` | Setiap baris jadi kartu | Tabel (kolom `visibleFrom: 'desktop'` disembunyikan) | Tabel lengkap |
| `Modal` | *Bottom sheet* dari bawah | Kartu di tengah | Kartu di tengah |
| `Pagination` | Hanya ikon panah | Teks + ikon | Teks + ikon |
| `UserMenu` | Berisi juga tema & bahasa | — | — |

Contoh kolom `DataTable`:

```tsx
const columns: DataTableColumn<User>[] = [
  { key: 'name', header: t('name'), cell: (u) => u.fullName },                  // judul kartu di HP
  { key: 'email', header: t('email'), cell: (u) => u.email, visibleFrom: 'desktop' },
  { key: 'actions', header: t('actions'), cell: (u) => <Actions user={u} />, mobile: 'actions' },
];
```

## 2. Warna & tema (terang / gelap / ikuti sistem)

Ubah tampilan seluruh aplikasi dari **satu file**: `src/app/globals.css`.

- **Warna brand** (`--color-brand-50` … `--color-brand-950`) → sesuaikan dengan identitas perusahaan.
- **Token semantik** (nilai terang di `:root`, nilai gelap di `@variant dark`):

| Class | Dipakai untuk |
| --- | --- |
| `bg-canvas` | Latar halaman |
| `bg-surface` | Kartu, panel, modal |
| `bg-surface-muted` | Kepala tabel, area lembut |
| `bg-surface-hover` | Hover baris/tombol |
| `border-line` / `border-line-strong` | Garis pemisah / border input |
| `text-fg` | Judul |
| `text-fg-soft` | Teks isi |
| `text-fg-muted` / `text-fg-subtle` | Teks sekunder / keterangan |
| `text-accent`, `bg-accent-soft`, `border-accent-line` | Link, item terpilih, sorotan |

Aturan:

1. Pakai token di atas, **bukan** `bg-white`, `text-slate-900`, dll. Token otomatis berganti saat mode gelap.
2. Warna status (hijau, kuning, merah, ungu) tidak punya token: tambahkan varian `dark:` sendiri,
   contoh `bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300`.
3. Sidebar dasbor dan panel login sengaja selalu gelap (`bg-brand-950`) di kedua mode.

Cara kerja tema:

- Pengguna memilih lewat `ThemeSwitcher` (ikon matahari / bulan / monitor) di header atau menu akun.
- Pilihan disimpan di cookie `theme` (`light` / `dark`; "ikuti sistem" = cookie dihapus).
- Server membaca cookie dan menulis class `light`/`dark` di `<html>`, jadi tidak ada kedip putih
  dan **tidak ada inline script** (CSP tetap ketat). Tanpa pilihan, `prefers-color-scheme` dari OS yang berlaku.
- Kode: `src/lib/theme.ts`, `src/components/molecules/ThemeSwitcher.tsx`, `src/app/[locale]/layout.tsx`.

## 3. Menambah komponen baru

```bash
npm run generate:component -- atoms StatusDot
npm run generate:component -- molecules InfoRow
npm run generate:component -- organisms ActivityFeed
npm run generate:component -- templates SettingsTemplate
```

Generator membuat `src/components/<level>/<Nama>.tsx` + `<Nama>.test.tsx` dari template yang
sudah memakai token tema dan class perangkat, lalu menambahkan export (urut abjad) ke
`src/components/<level>/index.ts`. Setelah itu: `import { InfoRow } from '@/components/molecules';`

Memilih level:

| Level | Isi | Contoh |
| --- | --- | --- |
| **atoms** | Elemen terkecil, tidak berisi komponen lain | `Button`, `Badge`, `Input`, `Icon` |
| **molecules** | Beberapa atom yang bekerja bersama | `FormField`, `SearchInput`, `StatCard` |
| **organisms** | Bagian UI lengkap | `DataTable`, `Modal`, `Sidebar` |
| **templates** | Tata letak halaman dengan slot, tanpa data | `DashboardTemplate` |

Membuat manual juga boleh: buat file `<Nama>.tsx` di folder level-nya dan tambahkan
`export * from './<Nama>';` ke `index.ts` di folder yang sama.

Aturan komponen di `src/components`:

- **Presentational**: data lewat props. Tidak boleh import `@/features`, `@/store`, `@/lib/api`,
  `@/lib/bff` (dicek ESLint). Komponen yang butuh Redux/API dibuat di `src/features/<fitur>/`.
- Teks tidak ditulis langsung; terima lewat props (sudah diterjemahkan oleh pemanggil) atau pakai
  `useTranslations` untuk label umum (`common.*`).
- Class Tailwind ditulis **lengkap** sebagai string (`'tablet:grid-cols-2'`), jangan dirangkai
  (`` `tablet:grid-cols-${n}` ``) karena Tailwind tidak akan menemukannya.
- Jangan pakai `style={{…}}` (CSP) — gunakan class.
- Varian sebagai peta objek (`const TONES = { neutral: '…', accent: '…' }`), mudah ditambah.
- Aksesibel: elemen semantik (`button`, `nav`, `dialog`), label/`aria-label` untuk tombol ikon,
  fokus keyboard terlihat (`focus-visible:outline-*`).

## 4. Daftar komponen

### Atoms
| Komponen | Kegunaan |
| --- | --- |
| `Avatar` | Inisial nama dengan warna stabil per nama |
| `Badge` | Label status (`tone`, opsi `dot`) |
| `Button`, `buttonClassName()` | Tombol (`primary`/`secondary`/`danger`/`ghost`, `sm`/`md`/`lg`, `iconOnly`, `loading`); `buttonClassName` untuk `Link` |
| `Card`, `CardHeader` | Kotak konten dengan judul, deskripsi, dan aksi |
| `Checkbox` | Kotak centang |
| `Icon` | Ikon SVG bawaan (tanpa library/CDN). Tambah ikon baru di `UI_ICON_PATHS` (ikon menu yang bisa dipilih admin: `MENU_ICON_PATHS`) |
| `Input`, `fieldClassName()` | Input teks |
| `Label` | Label form |
| `Logo` | Logo + nama aplikasi |
| `ProgressBar` | Progres (mis. upload) |
| `Select` | Dropdown pilihan (opsi `startIcon`, `compact`) |
| `Show` | Tampilkan konten hanya di perangkat tertentu |
| `Skeleton` | Placeholder saat memuat |
| `Spinner` | Indikator memuat |
| `Heading`, `Text` | Tipografi |

### Molecules
| Komponen | Kegunaan |
| --- | --- |
| `Alert` | Pesan info/sukses/peringatan/error dengan ikon |
| `CheckboxField` | Checkbox + label + deskripsi (opsi `tile`) |
| `EmptyState` | Tampilan saat data kosong |
| `FormActions` | Baris tombol form (opsi `sticky` di modal) |
| `FormField` | Label + input + pesan error/hint (siap untuk react-hook-form) |
| `LanguageSwitcher` | Pilih bahasa |
| `NavLink` | Link internal/eksternal yang aman |
| `PageHeader` | Judul halaman + subjudul + aksi |
| `Pagination` | Navigasi halaman |
| `PasswordField` | Input kata sandi dengan tombol tampil/sembunyi |
| `SearchInput` | Input pencarian dengan ikon |
| `SelectField` | Label + select + pesan |
| `StatCard` | Kartu angka statistik |
| `Tabs` | Tab (keyboard: panah kiri/kanan) |
| `ThemeSwitcher` | Pilih tema terang/gelap/sistem |

### Organisms
| Komponen | Kegunaan |
| --- | --- |
| `ConfirmButton` | Tombol yang meminta konfirmasi dulu (hapus, dll.) |
| `DataTable` | Tabel responsif (kartu di HP) + toolbar + footer + empty state |
| `Drawer` | Panel samping (kiri/kanan) |
| `Dropdown`, `dropdownItemClassName` | Menu tarik-turun |
| `FileDropzone` | Area seret & lepas berkas |
| `MobileMenu` | Tombol ☰ + panel menu untuk HP/tablet |
| `Modal` | Dialog (bottom sheet di HP) |
| `Sidebar` | Menu samping dasbor |
| `Toaster` | Notifikasi pojok layar |
| `Topbar` | Header dasbor |
| `TopNavigation` | Menu situs publik (horizontal / vertikal) |

### Templates
| Komponen | Kegunaan |
| --- | --- |
| `AuthTemplate` | Halaman login / lupa / reset kata sandi |
| `DashboardTemplate` | Halaman setelah login |
| `PublicTemplate` | Situs publik |

## 5. Notifikasi (toast)

Hasil aksi (berhasil / gagal) ditampilkan sebagai toast dari saga, bukan dari komponen:

```ts
import { showError, showSuccess } from '../toast/slice';

yield put(showSuccess('workOrders.toast.created'));   // kunci terjemahan
yield put(showError(toApiError(error)));              // pesan diterjemahkan dari kode error
```

Error validasi form tetap ditampilkan di dalam form (dekat field-nya).
