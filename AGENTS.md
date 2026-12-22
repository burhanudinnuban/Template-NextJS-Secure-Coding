# Aturan untuk AI Assistant — Frontend

File ini dibaca otomatis oleh AI coding assistant (Claude Code lewat `CLAUDE.md`, serta Codex, Cursor,
GitHub Copilot, dan tool lain yang mendukung `AGENTS.md`). Ikuti aturan di bawah setiap kali menambah
fitur, halaman, komponen, atau aksi. Jika permintaan bertentangan dengan aturan ini, **tanya dulu,
jangan menebak**. Detail lengkap ada di `docs/`; file ini adalah ringkasan yang wajib dipatuhi.

## 1. Tentang repo

Base code frontend standar **secure coding PT Waskita Karya**: Next.js 16 (App Router, Turbopack),
React 19, TypeScript strict, Tailwind CSS v4, Redux Toolkit + redux-saga, next-intl (`id`/`en`),
atomic design. Browser hanya bicara ke BFF (`/api/*` → backend). CSP ketat memakai nonce per request.
Pasangan repo `backend/`: endpoint dibuat di sana dulu.

## 2. Perintah

| Perintah | Kapan |
| --- | --- |
| `npm run generate:feature -- <jamak-kebab>` | **Fitur baru** (halaman + tabel + state + API), mis. `work-orders` |
| `npm run generate:component -- <atoms\|molecules\|organisms\|templates> <Nama>` | **Komponen UI baru** |
| `npm run check` | **Wajib lulus sebelum selesai**: format, lint, typecheck, test |
| `npm test -- <path>` | Test satu file/folder |
| `npm run build` | Cek build production (jangan saat `npm run dev` sedang berjalan) |
| `npm run audit:deps` | Harus 0 kerentanan high/critical |

## 3. Alur kerja

### Fitur baru

1. Pastikan endpoint backend sudah ada (`npm run generate:module -- work-order` di repo backend).
2. `npm run generate:feature -- work-orders`. Generator membuat `src/features/workOrders/` dan halaman
   `src/app/[locale]/(dashboard)/work-orders/page.tsx`. Ia juga mendaftarkan reducer + saga di
   `src/features/registry.ts`, `PERMISSIONS.workOrders.*` di `src/config/permissions.ts`, route di
   `PROTECTED_ROUTE_PREFIXES` (`src/config/routes.ts`), dan namespace i18n di `id.json` + `en.json`.
3. Samakan `workOrders.types.ts` dengan Response DTO backend.
4. Aksi baru (simpan, hapus, setujui) mengikuti pola: `workOrders.api.ts` → `workOrders.slice.ts`
   (`xRequested` / `xSucceeded` / `xFailed`) → `workOrders.saga.ts` → komponen. Contoh lengkap:
   `features/users`, `features/roles`.
5. Teks lengkap di `id.json` **dan** `en.json`.
6. Menu sidebar **tidak** ditulis di kode: admin menambahkannya dari halaman **Menu** (tersimpan di
   database).
7. `npm run check`.

Jangan menghapus komentar marker `// <generator:...>`; generator menyisipkan kode di sana.

### Halaman tanpa state

- Halaman dashboard: `src/app/[locale]/(dashboard)/<route>/page.tsx`, lalu tambahkan prefix-nya ke
  `PROTECTED_ROUTE_PREFIXES`.
- Halaman publik: `src/app/[locale]/(public)/<route>/page.tsx`.
- Page = Server Component tipis: `generateMetadata` + `getTranslations` + template/komponen fitur.
  Bungkus dengan `PermissionGate` bila butuh permission.

### Komponen UI

`npm run generate:component -- molecules InfoRow`. Pilih levelnya:

- **atoms**: elemen tunggal (`Button`, `Badge`)
- **molecules**: gabungan atom (`FormField`)
- **organisms**: bagian UI lengkap (`DataTable`, `Modal`)
- **templates**: tata letak dengan slot, tanpa data

Pakai ulang komponen yang ada sebelum membuat baru; daftarnya ada di `docs/COMPONENTS.md`.

## 4. Struktur dan penamaan

```text
src/
├── app/[locale]/(public|auth|dashboard)/<route>/page.tsx   halaman (route kebab-case)
├── app/api/[...path]/route.ts                              BFF proxy — jangan diubah tanpa review
├── components/<level>/<Nama>/                              SATU FOLDER PER KOMPONEN
│   ├── <Nama>.tsx                                          komponen (PascalCase)
│   ├── <Nama>.test.tsx                                     test-nya
│   └── <helper>.ts                                         file pendukung khusus komponen ini
├── components/<level>/index.ts                             barrel: export * from './<Nama>/<Nama>'
├── features/<fiturCamel>/                                  satu folder datar per fitur
│   ├── <fitur>.types.ts · <fitur>.api.ts · <fitur>.slice.ts · <fitur>.saga.ts · <fitur>.schemas.ts
│   ├── <Nama>Table.tsx · <Nama>Form.tsx                    komponen yang terhubung ke store
│   └── index.ts                                            API publik fitur
├── features/registry.ts                                    reducer + saga semua fitur
├── config/          env (zod), routes, permissions, ui
├── lib/             api (http client), bff, csp, safe-url, theme, utils (cn, saveBlob), zod
├── hooks/ · store/ · i18n/messages/{id,en}.json
```

- File logika fitur **diawali nama fitur** (`users.slice.ts`), helper khusus memakai nama deskriptif
  (`ip-network.ts`).
- Komponen yang butuh Redux/API/teks fitur → `src/features/<fitur>/`. Komponen tampilan yang dipakai
  banyak fitur → `src/components/`.

## 5. Import

- Dari luar folder: alias `@/` (`@/components/atoms`, `@/lib/api`, `@/features/auth`). ESLint menolak
  `../../`.
- Di dalam fitur yang sama: relatif (`./users.slice`). Fitur lain: lewat `index.ts`-nya
  (`@/features/auth`), atau `../auth/auth.slice` bila butuh action/selector internal.
- Di `src/components`: komponen di level yang sama → `../Icon/Icon`; komponen dari level lain → barrel
  (`@/components/atoms`).
- Validasi: `import { z } from '@/lib/zod'`, bukan `'zod'` (ESLint).
- Navigasi: `Link`, `useRouter`, `redirect` dari `@/i18n/navigation`, bukan `next/link` atau
  `next/navigation`.

## 6. Aturan wajib

### Keamanan

- **Komponen di `src/components` tetap presentational**: tidak boleh import `@/features`, `@/store`,
  `@/lib/api`, `@/lib/bff` (ESLint). Data lewat props.
- Semua panggilan API lewat `http` dari `@/lib/api` (lewat BFF). Jangan `fetch` ke backend. ID di path
  selalu `encodeURIComponent(id)`.
- Jangan simpan token, password, atau data sensitif di Redux, `localStorage`/`sessionStorage` (ESLint),
  URL, atau log. Password hanya lewat payload action ke saga.
- Jangan `dangerouslySetInnerHTML` (ESLint). Jangan inline `<script>`.
- Redirect dari input user wajib lewat `getSafeRedirectPath()`. Link `target="_blank"` wajib
  `rel="noopener noreferrer"`.
- `PermissionGate` / `useHasPermission` hanya **UX**; backend yang mengotorisasi. Cek **permission**
  (`PERMISSIONS.users.update`), jangan nama role.
- Env browser hanya `NEXT_PUBLIC_*` tanpa rahasia (`src/config/env.ts`). Env server di
  `src/config/server-env.ts`. Keduanya divalidasi zod dan ditulis di `.env.example`.

### CSP dan tampilan

- Jangan `style={{...}}` atau atribut `style` di HTML server; pakai class Tailwind.
- `motion`: aman untuk `whileTap`, `whileHover`, `whileFocus`, `layout`, `layoutId`. **Jangan**
  `initial`/`animate` pada elemen yang dirender server, dan jangan `AnimatePresence mode="popLayout"`.
  Utamakan animasi CSS (`motion-safe:animate-*`, `press`, `ease-spring`).
- Atom baru: tambahkan contohnya ke `src/components/atoms/atoms.csp.test.tsx`.
- Warna lewat token tema (`bg-surface`, `text-fg`, `text-fg-muted`, `border-line`, `bg-accent-soft`),
  bukan warna mentah, agar terang/gelap ikut berfungsi.
- Perangkat: tanpa prefix = mobile, `tablet:` (≥768px), `desktop:` (≥1024px). Jangan `sm:`/`md:`/`lg:`.
  Tulis class lengkap (jangan `` `grid-cols-${n}` ``). Gabungkan class dengan `cn()` dari
  `@/lib/utils`.
- Aksesibel: setiap input punya label, tombol ikon punya `aria-label`, fokus keyboard terlihat.

### State, data, form, teks

- Action: `xRequested` = perintah (ditangani saga); `xSucceeded`/`xLoaded`/`xFailed` = hasil.
- Saga: selalu pola `.type` (`takeLatest(listRequested.type, worker)`). Notifikasi lewat
  `put(showSuccess('fitur.toast.x'))` / `put(showError(apiError))`.
- Setiap slice baru me-reset state saat `signedOut` (`extraReducers`).
- `'use client'` hanya pada komponen yang butuh state, efek, atau event.
- Form: react-hook-form + `zodResolver`; schema berupa fungsi yang menerima translator validasi
  (contoh `features/users/users.schemas.ts`). Backend tetap memvalidasi ulang.
- Tampilkan pesan error API dengan `useErrorMessage()`.
- **Semua teks** lewat i18n: `useTranslations` (client) / `getTranslations` (server). Kunci sama di
  `id.json` dan `en.json`. Tidak ada teks hard-coded.
- Setiap tampilan data menangani status loading, kosong, dan error.

### Kualitas

- TypeScript strict: tanpa `any` tanpa alasan, tanpa `@ts-ignore`. Untuk props pakai `interface`.
- Jangan menonaktifkan aturan ESLint, kecuali per baris dengan alasan:
  `// eslint-disable-next-line <aturan> -- <alasan>`.
- Komentar kode dalam bahasa Inggris dan menjelaskan **mengapa**. Dokumentasi di `docs/` berbahasa
  Indonesia.
- Dependency baru hanya bila perlu, dengan alasan (pemeliharaan, lisensi, `npm audit` bersih, tidak
  memuat aset dari CDN pihak ketiga).

## 7. Test

- Vitest + Testing Library dengan globals (`describe`, `it`, `expect`, `vi`). **Jangan**
  `import ... from 'vitest'` (ditolak ESLint).
- Test di samping file: `Button/Button.test.tsx`, `users.saga.test.ts`.
- Komponen baru punya test render; saga baru diuji alur sukses dan gagalnya (contoh
  `features/auth/auth.saga.test.ts`).

## 8. Definition of Done

- [ ] Komponen di `src/components` tanpa store/API; komponen lama dipakai ulang sebelum membuat baru
- [ ] API lewat `http`; path param di-encode; tidak ada data sensitif di state/storage/URL/log
- [ ] Tidak ada `style` inline, inline script, atau `dangerouslySetInnerHTML`
- [ ] Slice baru me-reset saat `signedOut`; status loading/kosong/error ditangani
- [ ] Semua teks di `id.json` dan `en.json`; route terlindungi terdaftar di `PROTECTED_ROUTE_PREFIXES`
- [ ] Tombol/bagian dijaga `PermissionGate` sesuai permission backend
- [ ] Test baru lulus; `npm run check` lulus dan `npm run audit:deps` bersih; laporkan hasilnya apa
      adanya

## 9. Dokumen rujukan

| Topik | Dokumen |
| --- | --- |
| Arsitektur, alur Redux-Saga, BFF, RBAC | `docs/ARCHITECTURE.md` |
| Standar secure coding + checklist PR | `docs/SECURE-CODING.md` |
| Menambah fitur, halaman, bahasa, env | `docs/ADDING-A-FEATURE.md` |
| Komponen, token tema, perangkat, gerak (BeUI) | `docs/COMPONENTS.md` |
| Peta folder, snippet `fe-`, shortcut | `docs/MANUAL-CODING.md` |
| Memanggil endpoint baru, versi API | `README.md` bagian "Memanggil API baru dari frontend" |
