# Secure Frontend — Next.js

Base code frontend standar **secure coding PT Waskita Karya**. Pasangan dari repo `secure-backend`.

| Kebutuhan | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + React 19 + TypeScript |
| State & side effect | Redux Toolkit + **Redux-Saga** |
| UI | **Atomic Design** (atoms → molecules → organisms → templates → pages) + Tailwind CSS 4 |
| Tampilan | Responsif **mobile / tablet / desktop**, mode **terang / gelap / ikuti sistem**, semua warna dari satu file token |
| Multi bahasa | `next-intl` — Bahasa Indonesia (default) & English, URL `/id/...`, `/en/...` |
| Form | react-hook-form + zod (pesan validasi diterjemahkan) |
| HTTP | axios (satu klien, refresh sesi otomatis) melalui **BFF proxy** `/api/*` |
| Keamanan | CSP ketat dengan nonce per request, cookie HttpOnly, tanpa token di JavaScript |
| Test | Vitest + Testing Library |
| Halaman bawaan | Situs publik (menu dari database), login, lupa/reset password, dasbor, berkas, profil & sesi, pengguna, peran & hak akses, menu |

## Mulai cepat

Prasyarat: Node.js ≥ 22.12 (disarankan 24 LTS) dan backend berjalan (lihat repo backend).

```bash
cp .env.example .env.local      # BACKEND_INTERNAL_URL=http://localhost:4000
npm install
npm run dev                     # http://localhost:3000
```

Login dengan akun admin dari `npm run seed` di backend.

## Script

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Build & jalankan production |
| `npm run lint` | ESLint (aturan keamanan, atomic design, `--max-warnings=0`) |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm test` / `npm run test:cov` | Unit test / dengan coverage |
| `npm run generate:feature -- <nama>` | **Membuat fitur baru** sesuai standar ([docs/ADDING-A-FEATURE.md](docs/ADDING-A-FEATURE.md)) |
| `npm run generate:component -- <level> <Nama>` | **Membuat komponen UI baru** (atoms/molecules/organisms/templates) ([docs/COMPONENTS.md](docs/COMPONENTS.md)) |
| `npm run format` | Merapikan kode (Prettier) |
| `npm run audit:deps` | Cek kerentanan dependency |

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
│   ├── atoms/               #   Button.tsx, Badge.tsx, Show.tsx, ...   (satu file per komponen)
│   ├── molecules/           #   FormField.tsx, ThemeSwitcher.tsx, ...
│   ├── organisms/           #   DataTable.tsx, Modal.tsx, Sidebar.tsx, ...
│   └── templates/           #   AuthTemplate.tsx, DashboardTemplate.tsx, PublicTemplate.tsx
├── features/                # MODUL FITUR — satu folder datar per fitur:
│   ├── users/               #   types.ts api.ts slice.ts saga.ts UsersTable.tsx ... index.ts
│   ├── auth/                #   login, profil, sesi, lupa/reset password, PermissionGate
│   ├── navigation/          #   sidebar & menu publik dinamis
│   ├── roles/  menus/       #   halaman admin: peran & hak akses, menu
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

## Dokumentasi

- [ARCHITECTURE.md](docs/ARCHITECTURE.md): arsitektur, atomic design, alur data Redux-Saga, BFF
- [SECURE-CODING.md](docs/SECURE-CODING.md): **standar secure coding frontend** dan checklist review
- [ADDING-A-FEATURE.md](docs/ADDING-A-FEATURE.md): cara menambah fitur, halaman, bahasa
- [COMPONENTS.md](docs/COMPONENTS.md): **tampilan** — perangkat (mobile/tablet/desktop), tema terang/gelap, token warna, daftar & cara menambah komponen

## Deploy

```bash
docker build -t secure-frontend \
  --build-arg NEXT_PUBLIC_APP_NAME="Secure App" .
docker run -p 3000:3000 -e BACKEND_INTERNAL_URL=http://backend:4000 secure-frontend
```

- `NEXT_PUBLIC_*` ditanam saat **build** (jangan berisi rahasia). `BACKEND_INTERNAL_URL` dibaca saat
  **runtime**, sehingga image yang sama bisa dipromosikan dari staging ke production.
- Wajib di depan aplikasi: reverse proxy / load balancer dengan **HTTPS** yang menambahkan alamat
  klien ke `X-Forwarded-For` (`BFF_TRUSTED_PROXY_HOPS` = jumlah proxy tersebut).
- Telemetri Next.js dimatikan di image (`NEXT_TELEMETRY_DISABLED=1`). Untuk lokal: `npx next telemetry disable`.
