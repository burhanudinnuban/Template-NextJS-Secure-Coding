# Coding Manual Cepat — Frontend

Ringkasan untuk menulis kode dengan tangan secara cepat dan seragam: **file ditaruh di mana, diberi
nama apa, dan cara membuatnya dalam hitungan detik.** Semua alat di bawah sudah tersedia saat folder
dibuka di VS Code.

## 1. Pilih jalur tercepat

| Mau membuat | Cara tercepat |
| --- | --- |
| Fitur lengkap (halaman + tabel + state + API) | `Ctrl+Shift+P` → **Tasks: Run Task** → **Frontend: buat fitur baru**, atau `npm run generate:feature -- work-orders` |
| Komponen UI | Task **Frontend: buat komponen UI** (pilih level, ketik nama) |
| Halaman tambahan | Buat `src/app/[locale]/(dashboard)/<route>/page.tsx` → snippet `fe-page` |
| Form | `schemas.ts` → `fe-schema`, lalu `<Nama>Form.tsx` → `fe-form` |
| Aksi async baru (simpan, hapus, ...) | `fe-reducers` di `slice.ts`, `fe-api-call` di `api.ts`, `fe-worker` + `fe-watch` di `saga.ts` |
| Menjalankan semua pengecekan | Task **Frontend: cek semua** (`npm run check`) |

## 2. Peta folder: taruh di mana?

```text
src/
├── app/[locale]/(dashboard)/<route>/page.tsx   ← halaman (tipis: judul + komponen fitur)
├── features/<fitur>/                         ← satu fitur, semua file berdampingan
│   ├── types.ts          bentuk data dari API
│   ├── api.ts            panggilan HTTP fitur
│   ├── slice.ts          state Redux + selector
│   ├── saga.ts           alur async (panggil API, toast)
│   ├── schemas.ts        validasi form (zod)
│   ├── <Nama>Table.tsx / <Nama>Form.tsx      komponen fitur
│   └── index.ts          yang boleh dipakai dari luar fitur
├── components/{atoms,molecules,organisms,templates}/   ← UI umum, data hanya lewat props
├── hooks/ · lib/ · config/ · store/
└── i18n/messages/{id,en}.json                ← semua teks
```

Aturan sederhana: komponen yang butuh Redux/API ada di `features/`. Komponen tampilan saja yang dipakai
banyak fitur ada di `components/`.

## 3. Pola nama file

| File | Isi | Snippet |
| --- | --- | --- |
| `components/<level>/StatusDot.tsx` | Komponen `StatusDot` + `StatusDotProps` | `fe-component` |
| `StatusDot.test.tsx` | Test komponen | `fe-test` |
| `features/<fitur>/WorkOrdersPanel.tsx` | Komponen fitur (`'use client'`, Redux, teks) | `fe-client` |
| `app/[locale]/(dashboard)/work-orders/page.tsx` | `WorkOrdersPage` + metadata + `PermissionGate` | `fe-page` |
| `features/<fitur>/schemas.ts` | Schema zod + tipe `…FormValues` | `fe-schema` |
| `features/<fitur>/WorkOrderForm.tsx` | Form react-hook-form | `fe-form` |

Komponen memakai `PascalCase.tsx`. Folder fitur memakai `camelCase` (`workOrders`). Route memakai
`kebab-case` (`work-orders`).

## 4. Snippet: ketik prefix lalu `Tab`

**Snippet file.** Buat filenya dulu, lalu ketik prefix di file kosong. Nama komponen diambil dari nama
file. Namespace terjemahan dan nama selector diambil dari nama folder. Tekan `Tab` untuk pindah ke isian
berikutnya.

**Snippet di dalam kode:**

| Prefix | Hasil |
| --- | --- |
| `fe-t` / `fe-tserver` | `useTranslations(...)` (client) / `await getTranslations(...)` (server) |
| `fe-dispatch`, `fe-select` | `useAppDispatch()`, `useAppSelector(selector)` |
| `fe-reducers` | Tiga reducer satu aksi async: `…Requested` / `…Succeeded` / `…Failed` |
| `fe-worker`, `fe-watch` | Worker saga (panggil API, toast sukses/gagal) dan pendaftarannya |
| `fe-api-call` | Method API (`post`/`patch`/`put`) yang sudah di-`unwrap` |
| `fe-field` | `FormField` tersambung ke `register` dan pesan error |
| `fe-toast` | `showSuccess` / `showError` dari saga |

Import yang belum ada: kursor di nama bergaris merah → `Ctrl+.` → **Add all missing imports**.

Setiap snippet diuji dengan cara dikembangkan menjadi file sungguhan, lalu dicek dengan `tsc`, ESLint,
dan test. Daftar lengkapnya ada di `.vscode/frontend.code-snippets`.

## 5. Import

- Dari luar folder: alias `@/` (`@/components/atoms`, `@/lib/utils`, `@/features/auth`).
- Di dalam fitur yang sama: relatif (`./slice`, `./types`).
- ESLint menandai import yang naik dua folder atau lebih (`../../`).
- Memindahkan atau mengganti nama file di explorer VS Code memperbarui semua import ke file itu.

## 6. Shortcut VS Code yang paling menghemat waktu

| Tombol | Fungsi |
| --- | --- |
| `Ctrl+P`, ketik `UsersTa` | Buka file dengan cepat |
| `Ctrl+Shift+O` / `Ctrl+T` | Lompat ke fungsi/komponen di file ini / di seluruh proyek |
| `F12` / `Alt+F12` / `Shift+F12` | Ke definisi / intip / siapa saja yang memakai |
| `F2` | Ganti nama di semua file |
| `Ctrl+.` | Quick fix: tambah import, perbaikan ESLint |
| `Ctrl+Space` | Saran isian, termasuk snippet dan class Tailwind di dalam `cn(...)` |
| `Ctrl+Shift+P` → **Tasks: Run Task** | Generator fitur/komponen, cek semua |
| Simpan (`Ctrl+S`) | ESLint memperbaiki otomatis lalu Prettier merapikan |

Explorer sudah dirapikan: `X.test.tsx` terlipat di bawah `X.tsx`, sedangkan lockfile dan file konfigurasi
di bawah file utamanya (klik panah ▸). Folder `.next` dan `coverage` disembunyikan dari explorer.

## 7. Checklist halaman baru yang dibuat manual

1. `page.tsx` dengan `fe-page`, lalu komponen fiturnya.
2. Tambah route ke `PROTECTED_ROUTE_PREFIXES` di `src/config/routes.ts`, agar pengguna tanpa sesi
   diarahkan ke login. Tambah permission di `src/config/permissions.ts`.
3. Teks di `src/i18n/messages/id.json` **dan** `en.json` (namespace = nama fitur).
4. Menu dasbor: tambahkan dari halaman **Menu** di aplikasi. Menu disimpan di database, jadi tidak perlu
   deploy ulang.
5. `npm run check`.

Detail lain: [ADDING-A-FEATURE.md](ADDING-A-FEATURE.md) · komponen & desain:
[COMPONENTS.md](COMPONENTS.md).
