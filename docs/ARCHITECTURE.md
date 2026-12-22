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
| **Organisms** | Bagian UI besar & generik | `Topbar`, `Sidebar`, `DataTable`, `Modal` | Generik, data dari props |
| **Templates** | Kerangka halaman | `AuthTemplate`, `DashboardTemplate`, `PublicTemplate` | Tata letak, tanpa data |
| **Pages** | `src/app/**/page.tsx` | `users/page.tsx` | Mengisi template dengan komponen fitur |

ESLint **melarang** `src/components/**` meng-import `@/features`, `@/store`, `@/lib/api`, atau `@/lib/bff`.
Komponen yang butuh data/state ditempatkan langsung di `src/features/<fitur>/` dan menyusun
atom/molekul/organisme.

**Satu folder per komponen**: `atoms/Button/Button.tsx` + `Button.test.tsx` + file pendukungnya
(mis. `button-variants.ts`) berada di folder yang sama. Setiap level punya satu `index.ts` (barrel),
jadi import tetap pendek: `import { Button } from '@/components/atoms'`. Komponen baru:
`npm run generate:component -- <level> <Nama>`.

Aturan import di dalam `src/components`:
- komponen lain di **level yang sama** → path relatif ke filenya (`../Icon/Icon`), bukan barrel level
  sendiri (mencegah import melingkar);
- komponen dari **level lain** → barrel level itu (`@/components/atoms`).

Tampilan per perangkat (mobile/tablet/desktop), tema terang/gelap, dan token warna dijelaskan di
[COMPONENTS.md](COMPONENTS.md).

## 3. Modul fitur (`src/features/<fitur>`)

```text
features/users/            # satu folder DATAR per fitur
├── users.types.ts        # tipe data (cermin dari Response DTO backend)
├── users.api.ts          # panggilan HTTP fitur ini (hanya lewat `http` dari @/lib/api)
├── users.slice.ts        # state + reducer (Redux Toolkit) + selectors di bagian bawah
├── users.saga.ts         # side effect: panggil API, debounce, upload, toast, dll.
├── users.schemas.ts      # validasi form (zod) — opsional
├── UsersTable.tsx        # komponen yang terhubung ke store (langsung di folder fitur)
├── CreateUserForm.tsx
└── index.ts              # API publik fitur (yang boleh di-import dari luar)
```

File logika diberi awalan nama fitur (`users.slice.ts`), sama seperti backend (`users.service.ts`),
supaya nama tab editor dan hasil `Ctrl+P` tidak kembar. Helper khusus fitur memakai nama yang
menjelaskan isinya (`ip-network.ts`, `menu-order.ts`).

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
| Progress upload dari callback | `eventChannel` | `files/files.saga.ts` |
| Batalkan proses yang berjalan | `race` + `take` | tombol batal upload |
| Satu fitur error tidak mematikan fitur lain | `spawn` | `store/root-saga.ts` |
| Beri tahu hasil aksi | `put(showSuccess(key))` / `put(showError(err))` | `features/toast` |

## 5. Autentikasi & sesi

1. Login → backend menyetel cookie HttpOnly `access_token`, `refresh_token`, dan `has_session`.
2. Redux hanya menyimpan **profil user**, tidak pernah token.
3. `proxy.ts` mengecek `has_session` untuk redirect cepat ke `/login` (UX saja; otorisasi tetap di backend).
4. `AuthGuard` memuat profil (`GET /auth/me`) saat halaman dashboard dibuka.
5. Jika API menjawab 401, `lib/api.ts` memanggil `/auth/refresh` **satu kali** (dipakai
   bersama oleh request paralel) lalu mengulang request. Jika refresh gagal → `signedOut('session-expired')`
   → `AuthGuard` mengarahkan ke login (dengan `?next=` kembali ke halaman semula).
6. Saat sign out, state semua fitur di-reset (data user sebelumnya tidak tertinggal di memori).
7. Lupa password: `/forgot-password` (respons selalu sama, tidak membocorkan email terdaftar) →
   email berisi `/<lang>/reset-password#token=...` → `/reset-password` membaca token dari fragment,
   menghapusnya dari URL, lalu mengirim password baru. Setelah reset, semua sesi dicabut backend.
8. Profil: ubah nama & bahasa (UI ikut berpindah bahasa), lihat/cabut sesi aktif, keluar dari semua perangkat.

## 5a. Hak akses (RBAC) & menu dinamis

- `GET /auth/me` mengembalikan profil **plus** `permissions` (gabungan hak akses semua peran user).
  Disimpan di `state.auth.user.permissions`; dipakai oleh `PermissionGate` dan `useHasPermission()`.
- Sidebar (`features/navigation`) diambil dari `GET /menus/navigation` — sudah difilter backend sesuai
  peran & permission user — lalu divalidasi lagi oleh `toNavigationItems()` sebelum dirender.
  Menu dimuat ulang otomatis setelah login, setelah profil dimuat ulang, dan setelah admin mengubah menu/peran.
- Menu publik diambil di server (`features/navigation/navigation.server.ts`, `GET /menus/public` lewat
  `BACKEND_INTERNAL_URL`). Jika backend tidak bisa dihubungi, situs tetap tampil dengan menu minimal.
- Halaman admin: **Peran & Hak Akses** (`features/roles`), **Menu** (`features/menus`),
  **Pengguna** (`features/users`, multi-peran). Checkbox permission yang tidak dimiliki admin sendiri
  dinonaktifkan (backend juga menolak pemberian hak melebihi hak sendiri).

```text
Admin ubah peran/menu ──► saga: simpan ──► muat ulang daftar
                                       └─► currentUserRefreshRequested / navigationRequested
                                            └─► permission & sidebar ikut diperbarui tanpa login ulang
```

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
| Tema lewat cookie + class di `<html>` dari server | Tanpa kedip dan tanpa inline script (CSP ketat tetap berlaku) |
| Gaya & gerak BeUI: CSS dulu, `motion` hanya untuk gesture/layout | Terasa seperti produk modern, tetapi tanpa atribut `style` di HTML server (CSP ketat). Dijaga oleh test `atoms.csp.test.tsx` |
| Tiga nama perangkat (`tablet:`, `desktop:`) menggantikan `sm/md/lg/xl` | Satu bahasa yang sama untuk desainer & developer; ukuran diubah di satu tempat |
| Komponen: satu folder per komponen. Fitur: satu folder datar, file logika berawalan nama fitur (`users.slice.ts`) | Komponen, test, dan file pendukungnya selalu berdampingan; nama tab editor dan hasil pencarian file tidak kembar; pola nama sama dengan backend |
