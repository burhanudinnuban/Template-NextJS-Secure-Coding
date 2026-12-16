# Standar Secure Coding — Frontend

Aturan wajib untuk semua kode frontend yang dibangun dari template ini. Kolom "Implementasi"
menunjukkan contoh nyatanya di kode. Pemetaan ke ISO 27001, OWASP Top 10:2025, CWE Top 25, dan proses
CVE (backend + frontend): [SECURITY-COMPLIANCE.md](../../backend/docs/SECURITY-COMPLIANCE.md).

## 1. Kontrol keamanan yang sudah diterapkan

| Risiko | Kontrol | Implementasi |
| --- | --- | --- |
| **XSS** | CSP ketat: hanya script ber-nonce, tanpa `unsafe-inline`/`unsafe-eval` (production) | `src/proxy.ts`, `lib/csp.ts` |
| | Tidak ada `dangerouslySetInnerHTML`, `javascript:` URL, `eval` | ESLint `react/no-danger`, `react/jsx-no-script-url`, `no-eval` |
| | zod dijalankan tanpa JIT (`new Function`) agar CSP tanpa `unsafe-eval` tetap bersih; semua import zod lewat `@/lib/zod` | `lib/zod.ts`, ESLint `no-restricted-imports` |
| | Data dari user selalu dirender sebagai teks (React escaping) | `FilesTable` (nama file), `Alert` |
| **Pencurian token** | Token di cookie **HttpOnly**; tidak ada token di Redux/localStorage | backend + `lib/api.ts`; ESLint melarang `localStorage`/`sessionStorage` |
| **CSRF** | Cookie SameSite + proteksi Fetch-Metadata backend; header `Sec-Fetch-*`/`Origin` diteruskan BFF | `lib/bff.ts` |
| **Clickjacking** | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `proxy.ts`, `next.config.ts` |
| **Open redirect** | Parameter `?next=` divalidasi: hanya path relatif situs sendiri, dicek ulang setelah normalisasi & setelah prefix bahasa dibuang | `lib/safe-url.ts`, `i18n/utils.ts` |
| **SSRF / kebocoran ke host lain** | axios `allowAbsoluteUrls: false`; BFF hanya ke `BACKEND_INTERNAL_URL`, segmen `..` ditolak | `lib/api.ts`, `lib/bff.ts` |
| **Spoofing IP / bypass IP whitelist** | BFF hanya meneruskan IP dari proxy tepercaya terdekat (Next.js wajib di belakang reverse proxy). Jika IP klien tidak diketahui, request **ditolak** (403), tidak pernah dikirim atas nama server BFF yang ada di master whitelist backend | `getClientIp()`, `proxyToBackend()` |
| **Endpoint internal** | Health check backend tidak diteruskan BFF ke browser | `buildBackendUrl()` |
| **Logout massal tak sengaja** | Refresh sesi diserialkan antar-tab (Web Locks) agar tidak terdeteksi sebagai pencurian token | `lib/api.ts` |
| **Kebocoran rahasia** | Env server-only dipisah (`server-only`), `NEXT_PUBLIC_*` divalidasi & tidak berisi rahasia | `config/server-env.ts`, `config/env.ts` |
| | Source map production dimatikan, header `X-Powered-By` dihapus | `next.config.ts` |
| **Data user lain tertinggal** | Semua state fitur di-reset saat sign out | `extraReducers(signedOut)` di setiap slice |
| **Credential di DevTools** | DevTools hanya development, password disensor | `store/sanitize.ts` |
| **Kebocoran detail error** | Error boundary hanya menampilkan pesan umum + digest | `app/[locale]/error.tsx` |
| **Header keamanan** | HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP, CORP | `next.config.ts` |
| **Preferensi tema** | Disimpan di cookie `theme` (bukan Web Storage), nilainya divalidasi allow-list (`light`/`dark`) sebelum dipakai sebagai class; tema diterapkan oleh server sehingga **tidak perlu inline script** (CSP tetap ketat) | `lib/theme.ts`, `app/[locale]/layout.tsx` |
| **Pesan error di notifikasi** | Toast hanya menampilkan pesan terjemahan per kode error + Request ID, tidak pernah `error.message` mentah | `features/toast`, `hooks/useErrorMessage.ts` |
| **Aksi berbahaya tak sengaja** | Hapus / keluar dari semua perangkat wajib konfirmasi dialog | `ConfirmButton` |
| **Upload berbahaya** | Validasi tipe & ukuran di klien (UX) **dan** di backend (magic number) | `FileDropzone`, backend `FilesService` |
| **Bug yang berujung celah** | TypeScript strict + ESLint type-aware (`strictTypeChecked`): promise tak ditangani, `any` tidak aman, kondisi yang selalu benar/salah. Dicek saat mengetik, auto-fix saat simpan, dan `--max-warnings=0` di CI | `eslint.config.mjs`, `.vscode/settings.json` |
| **Header API deprecated** | Header `Deprecation`/`Sunset`/`Link` dari backend diteruskan BFF, sehingga pemakaian API versi lama terlihat | `lib/bff.ts`, `apiVersionBase()` |

## 2. Aturan wajib (DO / DON'T)

### Rendering & XSS
- ❌ Jangan pakai `dangerouslySetInnerHTML`. Jika benar-benar perlu (mis. konten rich text), sanitasi
  dengan library yang disetujui (DOMPurify) dan minta review keamanan.
- ❌ Jangan membangun URL dari input user untuk `href`/`src` tanpa validasi (tolak `javascript:`/`data:`).
- ❌ Jangan menambah inline `<script>` / `style={{...}}`; CSP akan memblokirnya. Gunakan class Tailwind.
- ✅ Script pihak ketiga (jika disetujui) wajib memakai `<Script nonce={nonce}>` dengan nonce dari
  `headers().get('x-nonce')` dan domainnya ditambahkan ke CSP secara eksplisit.

### Data & state
- ❌ Jangan menyimpan token, password, atau data sensitif di Redux, `localStorage`, `sessionStorage`, URL, atau log.
- ✅ Password hanya lewat di action (dikirim ke saga), tidak pernah ditulis ke state.
- ✅ Tambahkan `extraReducers(signedOut → initialState)` di setiap slice baru.
- ✅ Cookie non-sensitif buatan frontend (seperti `theme`) wajib `SameSite=Lax`, `Secure` di HTTPS, dan nilainya divalidasi sebelum dipakai.

### HTTP
- ✅ Semua panggilan API lewat `http` dari `@/lib/api` (jangan `fetch` langsung ke backend).
- ✅ ID di path selalu di-encode: `` `/users/${encodeURIComponent(id)}` ``.
- ❌ Jangan memanggil backend langsung dari browser (selalu lewat `/api/*`).

### Navigasi & redirect
- ✅ Redirect berdasarkan input user wajib lewat `getSafeRedirectPath()`.
- ✅ Link eksternal `target="_blank"` wajib `rel="noopener noreferrer"` (dicek ESLint).

### Otorisasi
- ✅ Menyembunyikan menu/tombol (`PermissionGate`, `useHasPermission`, menu dinamis) **hanya UX**.
  Backend wajib menolak akses yang tidak sah. Jangan pernah mengandalkan frontend untuk otorisasi.
- ✅ Cek **permission** (`PERMISSIONS.users.update`), bukan nama peran — peran bisa dibuat/diubah admin.
- ✅ Data menu dari server (tautan, ikon) dianggap tidak tepercaya: selalu lewat `toNavigationItems()`
  yang memvalidasi tautan dengan `isSafeMenuHref()` (tolak `javascript:`, `//host`, dll.) dan ikon dari daftar tetap.
- ✅ Token reset password hanya di *fragment* URL (`#token=`), dihapus dari address bar setelah dibaca,
  tidak pernah disimpan di state.

### Konfigurasi
- ❌ Jangan menaruh rahasia di `NEXT_PUBLIC_*` (ikut terkirim ke browser).
- ✅ Variabel baru: tambahkan ke schema zod (`config/env.ts` atau `config/server-env.ts`) dan `.env.example`.
- ✅ Validasi selalu `import { z } from '@/lib/zod'` (bukan `'zod'` langsung; dicek ESLint).

### Dependency
- ✅ `npm run audit:deps` harus bersih. Tambah library baru hanya setelah dicek pemeliharaan, lisensi,
  dan kerentanannya. Hindari library yang memuat aset dari CDN pihak ketiga.

## 3. Checklist code review (salin ke deskripsi PR)

```markdown
- [ ] Tidak ada dangerouslySetInnerHTML / inline script / style inline
- [ ] Tidak ada token/data sensitif di state, storage, URL, atau console
- [ ] Panggilan API lewat `http` client; path param di-encode
- [ ] Redirect dari input user divalidasi (getSafeRedirectPath)
- [ ] Slice baru me-reset state saat signedOut
- [ ] Komponen di src/components tetap presentational (tanpa store/API)
- [ ] Semua teks memakai i18n (id & en)
- [ ] Form divalidasi (zod) dan backend tetap memvalidasi ulang
- [ ] Endpoint versi baru dipakai hanya setelah backend-nya ter-deploy (apiVersionBase)
- [ ] npm run check dan build lulus; npm audit bersih
```
