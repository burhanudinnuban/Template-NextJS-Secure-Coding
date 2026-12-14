# Arsitektur Frontend

## 1. Gambaran besar

```text
Browser ──(same origin)──► Next.js
   │                         ├─ proxy.ts           : nonce CSP, redirect login, /id /en
   │                         ├─ app/[locale]/**    : halaman (Server + Client Components)
   │                         └─ app/api/[...path]  : BFF proxy ─────► Backend NestJS (jaringan internal)
   │
   └─ cookie HttpOnly (access/refresh token) — tidak pernah terlihat oleh JavaScript
```

Browser **hanya** bicara dengan origin frontend. Semua panggilan API ke `/api/v1/...` diteruskan
oleh BFF proxy ke backend. Manfaatnya: cookie first-party, tanpa CORS, backend tidak perlu dibuka
ke internet, dan header yang lewat difilter allow-list.

## 2. Atomic Design (`src/components`)

| Level | Isi | Contoh | Aturan |
| --- | --- | --- | --- |
| **Atoms** | Elemen terkecil | `Button`, `Input`, `Label`, `Badge`, `Spinner` | Murni tampilan, hanya props |
| **Molecules** | Gabungan beberapa atom | `FormField`, `Alert`, `Pagination`, `LanguageSwitcher` | Murni tampilan |
| **Organisms** | Bagian UI besar & generik | `AppHeader`, `Sidebar`, `DataTable`, `FileDropzone` | Generik, data dari props |
| **Templates** | Kerangka halaman | `AuthTemplate`, `DashboardTemplate` | Tata letak, tanpa data |
| **Pages** | `src/app/**/page.tsx` | `users/page.tsx` | Mengisi template dengan komponen fitur |

ESLint **melarang** `src/components/**` meng-import `@/features/*`, `@/store/*`, atau `@/lib/http/*`.
Komponen yang butuh data/state ditempatkan di `src/features/<fitur>/components/` dan menyusun
atom/molekul/organisme.

Setiap komponen punya folder sendiri: `Button/Button.tsx`, `Button/index.ts`, `Button/Button.test.tsx`.

## 3. Modul fitur (`src/features/<fitur>`)

```text
features/users/
├── types.ts        # tipe data (cermin dari Response DTO backend)
├── api.ts          # panggilan HTTP fitur ini (hanya lewat `http` dari lib/http/client)
├── slice.ts        # state + reducer (Redux Toolkit)
├── saga.ts         # side effect: panggil API, debounce, retry, upload, dll.
├── selectors.ts    # cara membaca state
├── schemas.ts      # validasi form (zod) — opsional
├── components/     # komponen yang terhubung ke store
└── index.ts        # API publik fitur (yang boleh di-import dari luar)
```

Fitur didaftarkan di `src/features/registry.ts` (reducer + saga). Generator melakukannya otomatis.

## 4. Alur data Redux-Saga

```text
Komponen ──dispatch(listRequested())──► Reducer (loading = true)
                                     └► Saga: takeLatest(listRequested)
                                            ├─ select(query)
                                            ├─ call(usersApi.list, query)
                                            └─ put(listLoaded(data)) / put(listFailed(error))
Komponen ◄──useAppSelector(selectUsersState)── Reducer
```

Konvensi nama action:
- `xxxRequested`: **perintah** yang ditangani saga (`loginRequested`, `uploadRequested`)
- `xxxSucceeded` / `xxxLoaded` / `xxxFailed`: **kejadian**; hanya mengubah state

Pola saga yang dicontohkan:

| Kebutuhan | Effect | Contoh |
| --- | --- | --- |
| Batalkan request lama bila ada yang baru | `takeLatest` | daftar user/berkas |
| Abaikan klik ganda saat proses berjalan | `takeLeading` | login, simpan |
| Tunggu user selesai mengetik | `debounce` | pencarian user |
| Progress upload dari callback | `eventChannel` | `files/saga.ts` |
| Batalkan proses yang berjalan | `race` + `take` | tombol batal upload |
| Satu fitur error tidak mematikan fitur lain | `spawn` | `store/root-saga.ts` |

## 5. Autentikasi & sesi

1. Login → backend menyetel cookie HttpOnly `access_token`, `refresh_token`, dan `has_session`.
2. Redux hanya menyimpan **profil user**, tidak pernah token.
3. `proxy.ts` mengecek `has_session` untuk redirect cepat ke `/login` (UX saja; otorisasi tetap di backend).
4. `AuthGuard` memuat profil (`GET /auth/me`) saat halaman dashboard dibuka.
5. Jika API menjawab 401, `lib/http/client.ts` memanggil `/auth/refresh` **satu kali** (dipakai
   bersama oleh request paralel) lalu mengulang request. Jika refresh gagal → `signedOut('session-expired')`
   → `AuthGuard` mengarahkan ke login (dengan `?next=` kembali ke halaman semula).
6. Saat sign out, state semua fitur di-reset (data user sebelumnya tidak tertinggal di memori).

## 6. Multi bahasa

- URL selalu berawalan bahasa: `/id/files`, `/en/files`. Default `id`.
- Teks UI di `src/i18n/messages/<locale>.json`. Server Component: `getTranslations`; Client Component: `useTranslations`.
- Bahasa aktif dikirim ke backend lewat header `x-lang`, sehingga pesan error backend ikut diterjemahkan.
- Navigasi selalu memakai `Link`/`useRouter`/`redirect` dari `@/i18n/navigation` (bukan dari `next/*`).

## 7. Keputusan teknis

| Keputusan | Alasan |
| --- | --- |
| CSP dengan **nonce per request** (tanpa `unsafe-inline`) | Perlindungan XSS paling kuat; konsekuensinya semua halaman dirender dinamis |
| `cacheComponents`/PPR **tidak** diaktifkan | Tidak kompatibel dengan nonce CSP. Untuk aplikasi internal berdata sensitif keamanan lebih utama; untuk halaman publik statis pertimbangkan SRI (`experimental.sri`) |
| BFF lewat Route Handler (bukan `rewrites`) | URL backend dibaca saat runtime, header difilter allow-list, streaming upload/download |
| Tanpa web font eksternal | Tidak ada request ke pihak ketiga; CSP tetap `font-src 'self'` |
| Redux DevTools hanya di development + sanitasi password | Data sensitif tidak bisa dilihat lewat ekstensi browser |
