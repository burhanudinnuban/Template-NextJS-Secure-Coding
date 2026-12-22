# Secure Frontend — Next.js

Base code frontend standar **secure coding PT Waskita Karya**. Pasangan dari repo `secure-backend`.

| Kebutuhan | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + React 19 + TypeScript |
| State & side effect | Redux Toolkit + **Redux-Saga** |
| UI | **Atomic Design** (atoms → molecules → organisms → templates → pages) + Tailwind CSS 4, gaya & gerak [BeUI](https://beui.dev) (`motion`, aman untuk CSP) |
| Tampilan | Responsif **mobile / tablet / desktop**, mode **terang / gelap / ikuti sistem**, semua warna dari satu file token |
| Multi bahasa | `next-intl` — Bahasa Indonesia (default) & English, URL `/id/...`, `/en/...` |
| Form | react-hook-form + zod (pesan validasi diterjemahkan) |
| HTTP | axios (satu klien, refresh sesi otomatis) melalui **BFF proxy** `/api/*` |
| Keamanan | CSP ketat dengan nonce per request, cookie HttpOnly, tanpa token di JavaScript |
| Test | Vitest + Testing Library |
| Halaman bawaan | Situs publik (menu dari database), login (+ MFA), lupa/reset password, dasbor, berkas, profil, sesi & MFA, pengguna, peran & hak akses, menu, IP whitelist, **audit trail**, **analitik API**, **peringatan keamanan** |

## Mulai cepat

Prasyarat: Node.js ≥ 22.12 (disarankan 24 LTS) dan backend berjalan (lihat repo backend).

```bash
cp .env.example .env.local      # BACKEND_INTERNAL_URL=http://localhost:4000
npm install
npm run dev                     # http://localhost:3000
```

Login dengan akun superadmin dari `npm run seed` di backend.

## Script

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Build & jalankan production |
| `npm run check` | **Jalankan sebelum push**: format, lint, typecheck, dan test (sama dengan CI) |
| `npm run lint` / `npm run lint:fix` | ESLint strict type-aware (keamanan, atomic design, `--max-warnings=0`) / perbaiki otomatis |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm test` / `npm run test:cov` | Unit test / dengan coverage |
| `npm run generate:feature -- <nama>` | **Membuat fitur baru** sesuai standar ([docs/ADDING-A-FEATURE.md](docs/ADDING-A-FEATURE.md)) |
| `npm run generate:component -- <level> <Nama>` | **Membuat komponen UI baru** (atoms/molecules/organisms/templates) ([docs/COMPONENTS.md](docs/COMPONENTS.md)) |
| `npm run format` / `npm run format:check` | Merapikan kode (Prettier) / cek saja |
| `npm run audit:deps` | Cek kerentanan dependency |

## Editor: cek otomatis & format saat simpan

Buka folder `frontend/` di VS Code, lalu pasang ekstensi yang disarankan (muncul otomatis, atau
`Ctrl+Shift+P` → *Extensions: Show Recommended Extensions*): **ESLint**, **Prettier**, **Tailwind CSS
IntelliSense**, **i18n Ally**, **EditorConfig**, **Vitest**. Pengaturan di `.vscode/settings.json` membuat:

- **Saat mengetik**: pelanggaran ESLint langsung digarisbawahi. Aturan yang dipakai: TypeScript
  `strictTypeChecked` (type-aware), `eslint-plugin-security`, React/Next.js, larangan
  `dangerouslySetInnerHTML`/`localStorage`, dan batas atomic design. Error tipe TypeScript juga langsung tampil.
- **Saat simpan**: perbaikan otomatis ESLint (`source.fixAll.eslint`) lalu format Prettier
  (`.prettierrc`). Akhir baris LF dan newline di akhir file dirapikan.
- Saran class Tailwind juga muncul di dalam `cn(...)`. i18n Ally menampilkan teks terjemahan langsung
  di kode dan menandai kunci yang belum ada di `id.json`/`en.json`.

CI menjalankan aturan yang sama dengan `--max-warnings=0`, jadi kode yang lolos di editor juga lolos di CI.
Sebelum push: `npm run check`. Menonaktifkan aturan hanya boleh per baris dengan alasan:
`// eslint-disable-next-line <aturan> -- <alasan>`.

## Coding manual lebih cepat

- **Tanpa mengetik perintah**: `Ctrl+Shift+P` → *Tasks: Run Task* → *Frontend: buat fitur baru*,
  *buat komponen UI*, atau *cek semua*.
- **Snippet `fe-`**: buat file (mis. `components/atoms/StatusDot/StatusDot.tsx`), lalu ketik `fe-component` +
  `Tab`. Nama komponen diambil dari nama file. Tersedia juga `fe-page`, `fe-schema` + `fe-form`,
  `fe-reducers`/`fe-worker`/`fe-watch`/`fe-api-call` untuk aksi async, `fe-t`, `fe-field`, `fe-toast`.
- **Import tanpa `../../`**: pakai `@/...`. ESLint menandai `../../`, dan memindahkan file memperbarui
  import-nya.
- Explorer lebih ringkas: `X.test.tsx` terlipat di bawah `X.tsx`.

Panduan lengkap (peta folder, pola nama file, semua snippet, shortcut):
[docs/MANUAL-CODING.md](docs/MANUAL-CODING.md).

## Bekerja dengan AI assistant

[AGENTS.md](AGENTS.md) berisi aturan dasar repo ini untuk AI coding assistant: alur menambah
fitur, struktur dan penamaan, aturan keamanan wajib, dan *definition of done*. Claude Code
membacanya lewat [CLAUDE.md](CLAUDE.md); Codex, Cursor, dan GitHub Copilot membaca `AGENTS.md`
langsung. Jika aturan dasar berubah, perbarui `AGENTS.md` bersama dokumen di `docs/`.

## Struktur folder

```text
src/
├── proxy.ts                 # nonce CSP, redirect login, routing bahasa (dulu "middleware")
├── app/
│   ├── [locale]/            # semua halaman ada di bawah /id atau /en
│   │   ├── (public)/        # situs publik: beranda, tentang, kontak (menu dari database)
│   │   ├── (auth)/          # login, lupa password, reset password
│   │   └── (dashboard)/     # setelah login (AuthGuard + DashboardTemplate): dasbor, berkas,
│   │                        #   pengguna, peran & hak akses, menu, profil
│   ├── api/[...path]/       # BFF proxy ke backend
│   └── healthz/             # health check container
│   └── globals.css          # ⭐ DESIGN TOKENS: warna brand, tema terang/gelap, ukuran perangkat
├── components/              # ATOMIC DESIGN: UI reusable, tanpa state global / API
│   ├── atoms/               #   Button/ Badge/ Show/ ...   (satu folder per komponen:
│   │   └── Button/          #     Button.tsx + Button.test.tsx + button-variants.ts)
│   ├── molecules/           #   FormField/ ThemeSwitcher/ ...
│   ├── organisms/           #   DataTable/ Modal/ Sidebar/ ...
│   └── templates/           #   AuthTemplate/ DashboardTemplate/ PublicTemplate/
├── features/                # MODUL FITUR — satu folder datar per fitur:
│   ├── users/               #   users.types.ts users.api.ts users.slice.ts users.saga.ts UsersTable.tsx index.ts
│   ├── auth/                #   login, profil, sesi, lupa/reset password, PermissionGate
│   ├── navigation/          #   sidebar & menu publik dinamis
│   ├── roles/  menus/       #   administrasi: peran & hak akses (superadmin), menu
│   ├── ipWhitelist/         #   superadmin: IP whitelist API
│   ├── files/  toast/       #   berkas, notifikasi
│   └── registry.ts          #   daftar reducer & saga (diisi otomatis oleh generator)
├── lib/                     # api.ts (http client) · bff.ts · csp.ts · safe-url.ts · theme.ts · zod.ts · utils.ts
├── config/                  # env (tervalidasi zod), routes, permission, ui.ts (ukuran perangkat)
├── hooks/                   # useDevice, useErrorMessage
├── store/                   # konfigurasi Redux + Saga
├── i18n/                    # konfigurasi bahasa
│   └── messages/{id,en}.json   # terjemahan
├── scripts/                 # generator fitur & komponen (tidak ikut di-bundle)
└── test/                    # setup test (unit test berada di samping kodenya: *.test.ts)
```

Penjelasan lengkap: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Menambah komponen UI baru

```bash
npm run generate:component -- atoms StatusDot
npm run generate:component -- molecules InfoRow
npm run generate:component -- organisms ActivityFeed
npm run generate:component -- templates SettingsTemplate
```

Generator membuat folder `src/components/<level>/<Nama>/` berisi `<Nama>.tsx` + `<Nama>.test.tsx` (sudah memakai token tema
dan class perangkat) dan menambahkan export-nya ke `src/components/<level>/index.ts`. Langsung bisa
dipakai: `import { InfoRow } from '@/components/molecules';`

| Level | Pilih jika komponennya… | Contoh yang sudah ada |
| --- | --- | --- |
| `atoms` | elemen terkecil, tidak berisi komponen lain | `Button`, `Badge`, `Input`, `Icon` |
| `molecules` | gabungan beberapa atom | `FormField`, `SearchInput`, `StatCard` |
| `organisms` | satu bagian UI yang lengkap | `DataTable`, `Modal`, `Sidebar` |
| `templates` | tata letak halaman dengan slot, tanpa data | `DashboardTemplate` |

Contoh hasil yang sudah disesuaikan (molecule):

```tsx
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface InfoRowProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/** mobile → label di atas nilai · tablet & desktop → label kiri, nilai kanan */
export function InfoRow({ label, children, className }: InfoRowProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1 border-b border-line py-3',
        'tablet:flex-row tablet:items-center tablet:justify-between',
        className,
      )}
    >
      <span className="text-sm text-fg-muted">{label}</span>
      <span className="text-sm font-medium text-fg">{children}</span>
    </div>
  );
}
```

Aturan singkat:

- **Data lewat props.** Komponen di `src/components` tidak boleh import `@/features`, `@/store`,
  `@/lib/api` (dicek ESLint). Komponen yang butuh Redux/API dibuat di `src/features/<fitur>/`.
- **Warna pakai token tema**: `bg-surface`, `bg-canvas`, `text-fg`, `text-fg-muted`, `border-line`,
  `text-accent` — otomatis berganti di mode gelap. Warna status (hijau/merah/kuning) tambahkan `dark:` sendiri.
- **Mobile dulu**, lalu `tablet:` (≥768px) dan `desktop:` (≥1024px):
  `grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4`. Untuk menyembunyikan per perangkat: `<Show on="mobile">`.
- Tulis class **lengkap** (jangan `` `tablet:grid-cols-${n}` ``) dan jangan pakai `style={{…}}` (diblokir CSP).
- Animasi: utamakan CSS (`motion-safe:animate-*`, `ease-out`, `ease-spring`, `press`). Library `motion` hanya
  untuk `whileTap`/`whileHover`/`layout`. Jangan `initial`/`animate` di elemen yang dirender server
  ([docs/COMPONENTS.md](docs/COMPONENTS.md) bagian 3).
- Tombol yang hanya berisi ikon wajib punya `aria-label`.

Membuat manual juga boleh: buat `<Nama>/<Nama>.tsx` di folder level-nya (snippet `fe-component`), lalu
tambahkan `export * from './<Nama>/<Nama>';` ke `index.ts` level itu. Panduan lengkap (token warna, perilaku
per perangkat, daftar komponen): [docs/COMPONENTS.md](docs/COMPONENTS.md).

## Memanggil API baru dari frontend

Semua panggilan API lewat `http` dari `@/lib/api`: otomatis melalui BFF `/api/*`, cookie sesi
HttpOnly, refresh sesi, dan header bahasa. Jangan memakai `fetch` langsung ke backend.

### A. Resource baru → generator

Setelah backend punya endpoint-nya (`npm run generate:module -- work-order` di repo backend):

```bash
npm run generate:feature -- work-orders
```

Hasilnya:

```text
src/features/workOrders/
├── workOrders.types.ts  # bentuk data (samakan dengan Response DTO backend)
├── workOrders.api.ts    # panggilan HTTP
├── workOrders.slice.ts  # state + reducer + selectors
├── workOrders.saga.ts   # memanggil API, debounce pencarian
├── WorkOrdersTable.tsx  # tabel responsif + pencarian + paginasi
└── index.ts             # yang boleh di-import dari luar fitur
src/app/[locale]/(dashboard)/work-orders/page.tsx
```

…dan otomatis mendaftarkan reducer & saga, konstanta `PERMISSIONS.workOrders.*`, route terlindungi,
serta teks di `src/i18n/messages/{id,en}.json`. Lalu login sebagai superadmin: beri hak akses
`work-orders.*` ke peran yang membutuhkan (halaman **Peran & Hak Akses**) dan tambahkan menunya di
halaman **Menu** (tautan `/work-orders`, hak akses wajib `work-orders.read`).

### B. Endpoint baru di fitur yang sudah ada

Contoh: tombol **Setujui** yang memanggil `POST /work-orders/:id/approve`. Alurnya selalu
**`workOrders.api.ts` → `workOrders.slice.ts` → `workOrders.saga.ts` → komponen**.

**1. `workOrders.api.ts`** — satu fungsi per endpoint; ID di path selalu di-encode:

```ts
approve: (id: string, note?: string) =>
  unwrap(
    http.post<ApiSuccessBody<WorkOrder>>(`/work-orders/${encodeURIComponent(id)}/approve`, { note }),
  ),
```

**2. `workOrders.slice.ts`** — satu action "perintah" (`…Requested`) dan action "hasil" (`…Succeeded` / `…Failed`).
Slice hasil generator belum punya `pendingIds`; tambahkan `pendingIds: string[]` ke state (nilai awal `[]`):

```ts
approveRequested(state, action: PayloadAction<string>) {
  state.pendingIds.push(action.payload); // untuk spinner di tombol
},
approveSucceeded(state, action: PayloadAction<WorkOrder>) {
  state.items = state.items.map((item) => (item.id === action.payload.id ? action.payload : item));
  state.pendingIds = state.pendingIds.filter((id) => id !== action.payload.id);
},
approveFailed(state, action: PayloadAction<string>) {
  state.pendingIds = state.pendingIds.filter((id) => id !== action.payload);
},
```

**3. `workOrders.saga.ts`** — memanggil API dan menampilkan notifikasi:

```ts
function* handleApprove(action: ReturnType<typeof approveRequested>): SagaIterator {
  try {
    const updated: WorkOrder = yield call(workOrdersApi.approve, action.payload);
    yield put(approveSucceeded(updated));
    yield put(showSuccess('workOrders.toast.approved')); // kunci terjemahan
  } catch (error) {
    yield put(approveFailed(action.payload));
    yield put(showError(toApiError(error))); // pesan error diterjemahkan otomatis
  }
}

// di watcher fitur:
yield takeEvery(approveRequested.type, handleApprove); // selalu pakai `.type`
```

**4. Komponen** — tampilkan tombol hanya untuk yang berhak (UX saja; backend tetap menolak dengan 403):

```tsx
const canApprove = useHasPermission(PERMISSIONS.workOrders.approve);
const pending = useAppSelector(selectWorkOrdersState).pendingIds.includes(row.id);

{canApprove && (
  <Button size="sm" loading={pending} onClick={() => dispatch(approveRequested(row.id))}>
    {t('actions.approve')}
  </Button>
)}
```

**5. Pelengkap**: tambahkan `approve: 'work-orders.approve'` di `src/config/permissions.ts`, teks
(`actions.approve`, `toast.approved`) di `src/i18n/messages/id.json` **dan** `en.json`, lalu test
untuk reducer/saga baru → `npm test`.

Checklist singkat:

- [ ] Panggilan lewat `http` dari `@/lib/api`; ID di path memakai `encodeURIComponent`.
- [ ] Tidak menyimpan token, password, atau data sensitif di Redux / storage / URL.
- [ ] Hasil aksi ditampilkan lewat `showSuccess` / `showError` di saga; error validasi form tetap di dalam form.
- [ ] Tombol/halaman dibatasi dengan `PermissionGate` atau `useHasPermission` (cek permission, bukan nama peran).
- [ ] Semua teks ada di `id.json` dan `en.json`.
- [ ] Endpoint publik yang dilindungi CAPTCHA (`@RequireCaptcha()` di backend) dipanggil lewat `withCaptcha`, dan formnya memanggil `prefetchCaptcha()` saat dibuka ([contoh](../backend/docs/SECURITY-FEATURES.md#6-captcha-proof-of-work)).

### Endpoint dengan versi API baru

Jika backend membuat versi baru untuk satu endpoint (mis. `/api/v2/users/:id`, lihat
[API-VERSIONING backend](../backend/docs/API-VERSIONING.md)), cukup endpoint itu yang dipindah:

```ts
http.get(`/users/${encodeURIComponent(id)}`, { baseURL: apiVersionBase(2) }); // -> /api/v2/users/:id
```

Endpoint lain tetap memakai `NEXT_PUBLIC_API_BASE_PATH` (`/api/v1`). Deploy frontend ini **setelah**
backend versi baru berjalan.

## Dokumentasi

- [ARCHITECTURE.md](docs/ARCHITECTURE.md): arsitektur, atomic design, alur data Redux-Saga, BFF
- [SECURE-CODING.md](docs/SECURE-CODING.md): **standar secure coding frontend** dan checklist review
- [ADDING-A-FEATURE.md](docs/ADDING-A-FEATURE.md): cara menambah fitur, halaman, bahasa
- [MANUAL-CODING.md](docs/MANUAL-CODING.md): **coding manual cepat** — peta folder, pola nama file, snippet `fe-`, shortcut VS Code
- [COMPONENTS.md](docs/COMPONENTS.md): **tampilan** — perangkat (mobile/tablet/desktop), tema terang/gelap, token warna, daftar & cara menambah komponen
- Backend: [SECURITY-FEATURES.md](../backend/docs/SECURITY-FEATURES.md) (MFA, audit trail, analitik, peringatan, antivirus, CAPTCHA), [SECURITY-COMPLIANCE.md](../backend/docs/SECURITY-COMPLIANCE.md) (ISO 27001, OWASP, CWE, CVE — mencakup frontend), [IP-WHITELIST.md](../backend/docs/IP-WHITELIST.md), [API-VERSIONING.md](../backend/docs/API-VERSIONING.md)

## Deploy

```bash
docker build -t secure-frontend \
  --build-arg NEXT_PUBLIC_APP_NAME="Secure App" .
docker run -p 3000:3000 -e BACKEND_INTERNAL_URL=http://backend:4000 secure-frontend
```

- `NEXT_PUBLIC_*` ditanam saat **build** (jangan berisi rahasia). `BACKEND_INTERNAL_URL` dibaca saat
  **runtime**, sehingga image yang sama bisa dipromosikan dari staging ke production.
- Wajib di depan aplikasi: reverse proxy / load balancer dengan **HTTPS** yang menambahkan alamat
  klien ke `X-Forwarded-For` (`BFF_TRUSTED_PROXY_HOPS` = jumlah proxy tersebut). Port Next.js tidak boleh
  dapat diakses langsung dari internet, karena IP klien dipakai untuk rate limit dan **IP whitelist** backend.
  Jika IP klien tidak bisa ditentukan, BFF menolak request (403 `IP_NOT_ALLOWED`).
- IP server frontend wajib ada di `IP_WHITELIST_MASTER` backend, karena menu publik dimuat dari server
  Next.js (server-side rendering). Selain itu, backend harus mempercayai alamat ini di `APP_TRUST_PROXY`.
- Aplikasi wajib diakses lewat **HTTPS** (atau `localhost` saat development): CAPTCHA login memakai WebCrypto
  yang hanya tersedia di *secure context*.
- Telemetri Next.js dimatikan di image (`NEXT_TELEMETRY_DISABLED=1`). Untuk lokal: `npx next telemetry disable`.
