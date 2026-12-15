# Standar Secure Coding — Frontend

Aturan wajib untuk semua kode frontend yang dibangun dari template ini. Kolom "Implementasi"
menunjukkan contoh nyatanya di kode.

## 1. Kontrol keamanan yang sudah diterapkan

| Risiko | Kontrol | Implementasi |
| --- | --- | --- |
| **XSS** | CSP ketat: hanya script ber-nonce, tanpa `unsafe-inline`/`unsafe-eval` (production) | `src/proxy.ts`, `lib/security/csp.ts` |
| | Tidak ada `dangerouslySetInnerHTML`, `javascript:` URL, `eval` | ESLint `react/no-danger`, `react/jsx-no-script-url`, `no-eval` |
| | Data dari user selalu dirender sebagai teks (React escaping) | `FilesTable` (nama file), `Alert` |
| **Pencurian token** | Token di cookie **HttpOnly**; tidak ada token di Redux/localStorage | backend + `lib/http/client.ts`; ESLint melarang `localStorage`/`sessionStorage` |
| **CSRF** | Cookie SameSite + proteksi Fetch-Metadata backend; header `Sec-Fetch-*`/`Origin` diteruskan BFF | `lib/bff/backend-proxy.ts` |
| **Clickjacking** | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `proxy.ts`, `next.config.ts` |
| **Open redirect** | Parameter `?next=` divalidasi: hanya path relatif situs sendiri, dicek ulang setelah normalisasi & setelah prefix bahasa dibuang | `lib/security/safe-redirect.ts`, `i18n/utils.ts` |
| **SSRF / kebocoran ke host lain** | axios `allowAbsoluteUrls: false`; BFF hanya ke `BACKEND_INTERNAL_URL`, segmen `..` ditolak | `lib/http/client.ts`, `lib/bff/backend-proxy.ts` |
| **Spoofing IP** | BFF hanya meneruskan IP dari proxy tepercaya terdekat (Next.js wajib di belakang reverse proxy) | `getClientIp()` |
| **Endpoint internal** | Health check backend tidak diteruskan BFF ke browser | `buildBackendUrl()` |
| **Logout massal tak sengaja** | Refresh sesi diserialkan antar-tab (Web Locks) agar tidak terdeteksi sebagai pencurian token | `lib/http/client.ts` |
| **Kebocoran rahasia** | Env server-only dipisah (`server-only`), `NEXT_PUBLIC_*` divalidasi & tidak berisi rahasia | `config/server-env.ts`, `config/env.ts` |
| | Source map production dimatikan, header `X-Powered-By` dihapus | `next.config.ts` |
| **Data user lain tertinggal** | Semua state fitur di-reset saat sign out | `extraReducers(signedOut)` di setiap slice |
| **Credential di DevTools** | DevTools hanya development, password disensor | `store/sanitize.ts` |
| **Kebocoran detail error** | Error boundary hanya menampilkan pesan umum + digest | `app/[locale]/error.tsx` |
| **Header keamanan** | HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP, CORP | `next.config.ts` |
| **Upload berbahaya** | Validasi tipe & ukuran di klien (UX) **dan** di backend (magic number) | `FileDropzone`, backend `FilesService` |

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

### HTTP
- ✅ Semua panggilan API lewat `http` dari `@/lib/http/client` (jangan `fetch` langsung ke backend).
- ✅ ID di path selalu di-encode: `` `/users/${encodeURIComponent(id)}` ``.
- ❌ Jangan memanggil backend langsung dari browser (selalu lewat `/api/*`).

### Navigasi & redirect
- ✅ Redirect berdasarkan input user wajib lewat `getSafeRedirectPath()`.
- ✅ Link eksternal `target="_blank"` wajib `rel="noopener noreferrer"` (dicek ESLint).

### Otorisasi
- ✅ Menyembunyikan menu/tombol (`RoleGate`, `roles` di navigasi) **hanya UX**. Backend wajib menolak
  akses yang tidak sah. Jangan pernah mengandalkan frontend untuk otorisasi.

### Konfigurasi
- ❌ Jangan menaruh rahasia di `NEXT_PUBLIC_*` (ikut terkirim ke browser).
- ✅ Variabel baru: tambahkan ke schema zod (`config/env.ts` atau `config/server-env.ts`) dan `.env.example`.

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
- [ ] npm run lint, typecheck, test, build lulus; npm audit bersih
```
