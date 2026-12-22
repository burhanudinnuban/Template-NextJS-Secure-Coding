# Komponen UI, Perangkat, dan Tema

Panduan untuk mengubah tampilan dan menambah komponen. Semua komponen bersama ada di
`src/components/<level>/<Nama>/<Nama>.tsx` (satu folder per komponen: komponen + test + file
pendukungnya) dan di-import dari `@/components/<level>`.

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

- **Warna aksi** (nama mengikuti BeUI/shadcn). Ubah `--primary` sekali, semua tombol, checkbox,
  switch, dan indikator tab ikut berubah di kedua mode:

| Class | Dipakai untuk |
| --- | --- |
| `bg-primary`, `hover:bg-primary-hover`, `text-primary-foreground` | Aksi utama (tombol, checkbox, switch) |
| `outline-ring` / `ring-ring` | Cincin fokus keyboard |
| `bg-destructive`, `hover:bg-destructive-hover` | Aksi berbahaya (hapus) |
| `text-success`, `text-warning` | Status (untuk komponen BeUI) |

Token `--background`, `--foreground`, `--card`, `--muted`, `--muted-foreground`, `--border`, dan
`--border-strong` hanya **alias** supaya komponen yang disalin dari beui.dev langsung cocok. Di kode
kita sendiri tetap pakai nama di tabel pertama (`bg-surface`, `border-line`, ...).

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
- Kode: `src/lib/theme.ts`, `src/components/molecules/ThemeSwitcher/ThemeSwitcher.tsx`, `src/app/[locale]/layout.tsx`.

## 3. Gerak & interaksi (BeUI)

Atom memakai gaya dan "fisika" dari [BeUI](https://beui.dev) (lisensi MIT): tombol mengecil sedikit
dengan pegas saat ditekan, centang checkbox tergambar, thumb switch memantul halus, skeleton berkilau,
input bergetar saat menjadi tidak valid, garis tab meluncur ke tab yang dipilih. Semua gerak **dimatikan
otomatis** bila pengguna memilih "kurangi gerakan" di sistem operasinya.

| Token | Tempat | Dipakai untuk |
| --- | --- | --- |
| `ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`) | `globals.css` | Hover, warna, kemunculan. Menggantikan `ease-out` bawaan Tailwind yang lebih lemah |
| `ease-spring` | `globals.css` | Gerak dengan sedikit pantulan (thumb switch, *pop-in*). Hasil sampling pegas BeUI ke `linear()` CSS |
| `press` | `globals.css` | Utility: elemen mengecil ke 97% saat ditekan (dipakai `buttonClassName()` untuk `Link`) |
| `animate-shimmer`, `animate-shake`, `animate-pop-in`, `animate-fade-up` | `globals.css` | Animasi CSS siap pakai (selalu dengan prefix `motion-safe:`) |
| `EASE_OUT`, `SPRING_PRESS`, `SPRING_LAYOUT`, ... | `src/lib/ease.ts` | Konfigurasi untuk library `motion` (nilai sama dengan CSS) |

**Pilih CSS dulu, `motion` hanya bila perlu fisika pegas.** Contoh di kode: `Button` (`whileTap`) dan
garis `Tabs` (`layoutId`) memakai `motion`; selebihnya CSS murni.

Aturan `motion` karena CSP ketat (tanpa `'unsafe-inline'` untuk style):

- ✅ Aman: `whileTap`, `whileHover`, `whileFocus`, `layout`, `layoutId`, `animate()` dari event handler.
  Animasi berjalan lewat API DOM, bukan atribut `style`.
- ❌ Jangan: `initial`/`animate`/`style={…}` pada elemen yang ikut dirender server. `motion` akan
  menulis `style="…"` di HTML dan browser memblokirnya (muncul laporan pelanggaran CSP).
- ❌ Jangan: `<AnimatePresence mode="popLayout">` (menyisipkan tag `<style>` tanpa nonce).
- Hormati "kurangi gerakan": `useReducedMotion()` untuk `motion`, prefix `motion-safe:` untuk CSS.
- Test `src/components/atoms/atoms.csp.test.tsx` merender atom di "server" dan gagal bila ada atribut
  `style` atau tag `<style>`. Tambahkan contoh komponen baru Anda ke test tersebut.

### Mengambil komponen lain dari beui.dev

1. Buka komponennya di beui.dev → salin kodenya ke `src/components/<level>/<Nama>/<Nama>.tsx`.
   `@/lib/ease` dan `cn` dari `@/lib/utils` sudah tersedia dengan nama yang sama.
2. **Baca dan tinjau kodenya** sebelum dipakai (kode pihak ketiga). Buang fitur suara (Web Audio) dan
   apa pun yang memanggil jaringan.
3. Sesuaikan dengan aturan CSP di atas, ganti teks bahasa Inggris dengan `useTranslations`, pakai
   token warna kita.
4. Bila memakai CLI `npx shadcn add @beui/...`: **tolak** penimpaan `src/lib/utils.ts` (berisi helper
   lain) dan `globals.css`. Dependensi baru wajib lolos `npm audit`.

## 4. Menambah komponen baru

```bash
npm run generate:component -- atoms StatusDot
npm run generate:component -- molecules InfoRow
npm run generate:component -- organisms ActivityFeed
npm run generate:component -- templates SettingsTemplate
```

Generator membuat folder `src/components/<level>/<Nama>/` berisi `<Nama>.tsx` + `<Nama>.test.tsx` dari template yang
sudah memakai token tema dan class perangkat, lalu menambahkan export (urut abjad) ke
`src/components/<level>/index.ts`. Setelah itu: `import { InfoRow } from '@/components/molecules';`

Memilih level:

| Level | Isi | Contoh |
| --- | --- | --- |
| **atoms** | Elemen terkecil, tidak berisi komponen lain | `Button`, `Badge`, `Input`, `Icon` |
| **molecules** | Beberapa atom yang bekerja bersama | `FormField`, `SearchInput`, `StatCard` |
| **organisms** | Bagian UI lengkap | `DataTable`, `Modal`, `Sidebar` |
| **templates** | Tata letak halaman dengan slot, tanpa data | `DashboardTemplate` |

Membuat manual juga boleh: buat folder `<Nama>/` berisi `<Nama>.tsx` di folder level-nya (snippet
`fe-component`), lalu tambahkan `export * from './<Nama>/<Nama>';` ke `index.ts` level itu. File
pendukung yang hanya dipakai komponen itu (varian, helper, test) disimpan di folder yang sama.

Aturan komponen di `src/components`:

- **Presentational**: data lewat props. Tidak boleh import `@/features`, `@/store`, `@/lib/api`,
  `@/lib/bff` (dicek ESLint). Komponen yang butuh Redux/API dibuat di `src/features/<fitur>/`.
- Teks tidak ditulis langsung; terima lewat props (sudah diterjemahkan oleh pemanggil) atau pakai
  `useTranslations` untuk label umum (`common.*`).
- Class Tailwind ditulis **lengkap** sebagai string (`'tablet:grid-cols-2'`), jangan dirangkai
  (`` `tablet:grid-cols-${n}` ``) karena Tailwind tidak akan menemukannya.
- Jangan pakai `style={{…}}` (CSP) — gunakan class. Untuk animasi lihat bagian 3.
- Varian sebagai peta objek (`const TONES = { neutral: '…', accent: '…' }`), mudah ditambah.
- Aksesibel: elemen semantik (`button`, `nav`, `dialog`), label/`aria-label` untuk tombol ikon,
  fokus keyboard terlihat (`focus-visible:outline-*`).

## 5. Daftar komponen

### Atoms
| Komponen | Kegunaan |
| --- | --- |
| `Avatar` | Inisial nama dengan warna stabil per nama |
| `Badge` | Label status: `tone`, `appearance` (`soft`/`solid`/`outline`), `size`, `dot`, `pulse` (titik berdenyut untuk status "live") |
| `Button`, `buttonClassName()` | Tombol dengan tekan-pegas: `variant` (`primary`/`secondary`/`outline`/`soft`/`ghost`/`danger`), `size`, `shape` (`rounded`/`pill`), `startIcon`/`endIcon` (spinner menggantikan `startIcon` saat `loading`, tanpa geser), `iconOnly`, `fullWidth`, `pressScale`. `buttonClassName()` untuk `Link` (juga di server component) |
| `Card`, `CardHeader`, `CARD_TARGET_CLASS` | Kotak konten: `variant` (`outlined`/`muted`/`elevated`), `padding` (`none`/`sm`/`md`), `interactive` (naik saat hover, mengecil saat ditekan), `selected`. Kartu yang bisa diklik: taruh `Link` dengan `className={CARD_TARGET_CLASS}` di dalamnya |
| `Checkbox` | Kotak centang native (cocok dengan `register`) dengan centang animasi; `indeterminate` untuk "pilih semua" sebagian. `className` mengatur pembungkus (layout) |
| `Icon` | Ikon SVG bawaan (tanpa library/CDN). Tambah ikon baru di `UI_ICON_PATHS` (ikon menu yang bisa dipilih admin: `MENU_ICON_PATHS`) |
| `Input`, `fieldClassName()` | Input teks |
| `Label` | Label form |
| `Logo` | Logo + nama aplikasi |
| `ProgressBar` | Progres (mis. upload), mengisi dengan halus: `tone`, `size` |
| `Select` | Dropdown pilihan (opsi `startIcon`, `compact`) |
| `Show` | Tampilkan konten hanya di perangkat tertentu |
| `Skeleton` | Placeholder saat memuat dengan kilau (*shimmer*). Di panel gelap: `className="[--shimmer:rgb(255_255_255/0.08)]"` |
| `Spinner` | Indikator memuat: `variant` `ring` (busur) / `dots` (tiga titik) |
| `Switch` | Saklar on/off native (`role="switch"`, cocok dengan `register`), thumb memantul; `size` `sm`/`md` |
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
| `Tabs` | Tab dengan garis aktif yang meluncur (keyboard: panah kiri/kanan) |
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

## 6. Notifikasi (toast)

Hasil aksi (berhasil / gagal) ditampilkan sebagai toast dari saga, bukan dari komponen:

```ts
import { showError, showSuccess } from '../toast/toast.slice';

yield put(showSuccess('workOrders.toast.created'));   // kunci terjemahan
yield put(showError(toApiError(error)));              // pesan diterjemahkan dari kode error
```

Error validasi form tetap ditampilkan di dalam form (dekat field-nya).
