# Menambah Fitur, Halaman, Bahasa, dan Komponen

> Menulis dengan tangan? Snippet `fe-page`, `fe-schema`, `fe-form`, `fe-reducers`, `fe-worker`,
> `fe-watch`, dan `fe-api-call` membuat kerangka setiap langkah di bawah dalam satu `Tab`. Lihat
> [MANUAL-CODING.md](MANUAL-CODING.md).

## 1. Fitur baru (disarankan: generator)

Buat endpoint di backend dulu (`npm run generate:module -- work-order` di repo backend), lalu:

```bash
npm run generate:feature -- work-orders
```

Halaman hasil generator hanya tampil untuk user yang punya permission `work-orders.read`
(dibuat oleh generator modul backend).

Yang dibuat:

```text
src/features/workOrders/
├── workOrders.types.ts  workOrders.api.ts  workOrders.slice.ts (+ selectors)  workOrders.saga.ts
├── WorkOrdersTable.tsx      # tabel responsif (kartu di HP) + pencarian (debounce) + paginasi
└── index.ts                 # yang boleh di-import dari luar fitur
src/app/[locale]/(dashboard)/work-orders/page.tsx
```

…dan **otomatis mendaftarkan**:
- reducer & saga di `src/features/registry.ts`
- konstanta permission `PERMISSIONS.workOrders.*` di `src/config/permissions.ts`
- route terlindungi di `src/config/routes.ts`
- namespace `workOrders` di `src/i18n/messages/id.json` & `en.json`

Menu **tidak** ditulis di kode: menu dashboard dan menu publik disimpan di database dan diatur
administrator dari halaman **Menu**.

Langkah selanjutnya:
1. Sesuaikan `workOrders.types.ts` dengan Response DTO backend.
2. Lengkapi/terjemahkan teks di `src/i18n/messages/*.json`.
3. Untuk create/update/delete, contek pola `features/users` atau `features/roles`
   (action `xxxRequested` → saga → `xxxSucceeded/Failed` + toast, form di `Modal`,
   hapus lewat `ConfirmButton`).
4. Tambahkan test untuk saga/reducer baru → `npm test`.
5. Login sebagai admin:
   - **Peran & Hak Akses** → centang `work-orders.*` untuk peran yang membutuhkan.
   - **Menu** → tambah menu dasbor dengan tautan `/work-orders`, ikon, dan hak akses wajib `work-orders.read`.

## 1a. Menyembunyikan tombol sesuai hak akses

```tsx
import { PERMISSIONS } from '@/config/permissions';
import { PermissionGate, useHasPermission } from '@/features/auth';

// Bagian halaman: tampilkan pesan "tidak punya akses" jika permission tidak ada
<PermissionGate allOf={[PERMISSIONS.workOrders.read]}>...</PermissionGate>

// Tombol: sembunyikan tanpa pesan
<PermissionGate allOf={[PERMISSIONS.workOrders.delete]} fallback={null}>
  <DeleteButton />
</PermissionGate>

// Di dalam komponen
const canEdit = useHasPermission(PERMISSIONS.workOrders.update);
```

Selalu cek **permission**, bukan nama peran (`role === 'admin'`): peran dibuat dan diubah admin
kapan saja. Semua ini hanya UX — backend tetap menolak (403) setiap aksi tanpa permission.

## 2. Menambah action + saga (contoh: hapus data)

```ts
// workOrders.slice.ts
deleteRequested(state, action: PayloadAction<string>) { state.pendingIds.push(action.payload); },
deleteSucceeded(state, action: PayloadAction<string>) { /* hapus dari pendingIds */ },
deleteFailed(state, action: PayloadAction<string>) { /* hapus dari pendingIds */ },

// workOrders.api.ts
remove: async (id: string) => { await http.delete(`/work-orders/${encodeURIComponent(id)}`); },

// workOrders.saga.ts
function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(workOrdersApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
    yield put(showSuccess('workOrders.toast.deleted')); // notifikasi (kunci terjemahan)
  } catch (error) {
    yield put(deleteFailed(action.payload));
    yield put(showError(toApiError(error)));            // pesan error diterjemahkan otomatis
  }
}
// di watcher:
yield takeEvery(deleteRequested.type, handleDelete);
```

> Selalu gunakan `.type` sebagai pattern (`takeEvery(deleteRequested.type, ...)`). Memberikan
> action creator langsung akan cocok dengan SEMUA action.

## 3. Komponen UI baru (atomic design)

```bash
npm run generate:component -- molecules InfoRow
```

1. Tentukan levelnya: atom (elemen tunggal), molecule (gabungan atom), organism (bagian UI besar),
   atau template (tata letak halaman).
2. Generator membuat folder `src/components/<level>/<Nama>/` (`<Nama>.tsx` + test), dan menambah
   export di `src/components/<level>/index.ts`.
3. Komponen hanya menerima data lewat props, tanpa Redux dan tanpa API (dicek ESLint).
4. Pakai token tema (`bg-surface`, `text-fg`, `border-line`, …) dan prefix perangkat (`tablet:`,
   `desktop:`); jangan pakai `style={{...}}` (diblokir CSP).
5. Pastikan aksesibel: label, `aria-*`, fokus keyboard.

Detail lengkap (perangkat, tema, daftar komponen): [COMPONENTS.md](COMPONENTS.md).

## 4. Halaman baru tanpa state

```tsx
// src/app/[locale]/(dashboard)/help/page.tsx
export default async function HelpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'help' });
  return <PageHeader title={t('title')} />;
}
```

Halaman di dalam `(dashboard)` otomatis memakai layout & `AuthGuard`. Tambahkan juga prefix-nya ke
`PROTECTED_ROUTE_PREFIXES` di `src/config/routes.ts` agar `proxy.ts` mengarahkan ke login saat belum ada sesi.

Halaman publik (sebelum login) dibuat di `src/app/[locale]/(public)/<nama>/page.tsx`: otomatis memakai
header + menu publik. Lalu tambahkan menunya di halaman **Menu** (area publik) dengan tautan `/<nama>`.

## 5. Bahasa baru

1. Tambahkan kode bahasa ke `locales` di `src/i18n/routing.ts`.
2. Salin `src/i18n/messages/id.json` menjadi `src/i18n/messages/<kode>.json` dan terjemahkan.
3. Tambahkan label bahasa di namespace `language` pada semua file messages.
4. Di backend, tambahkan folder `src/i18n/<kode>/` dan nilai `DEFAULT_LANGUAGE` jika perlu.

## 6. Variabel environment baru

- Untuk server saja (rahasia, URL internal): `src/config/server-env.ts`, dibaca saat runtime.
- Untuk browser (bukan rahasia): `src/config/env.ts` dengan awalan `NEXT_PUBLIC_`, ditanam saat build.
- Selalu dokumentasikan di `.env.example`.
