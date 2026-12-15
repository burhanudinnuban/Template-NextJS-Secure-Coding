#!/usr/bin/env node
/**
 * Scaffolds a new feature that follows the project standard:
 *   types / api / slice / saga / selectors / table component / page / translations,
 * and registers it in the store, the navigation and the protected routes.
 *
 *   npm run generate:feature -- work-orders            (plural, kebab-case = URL + API path)
 *   npm run generate:feature -- work-orders --admin    (menu & page visible to admins only)
 *
 * It pairs with the backend generator: `npm run generate:module -- work-order` there
 * creates the matching `/api/v1/work-orders` endpoints.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..');
const SRC = join(ROOT, 'src');

const args = process.argv.slice(2);
const name = args[0];
const adminOnly = args.includes('--admin');
if (!name || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
  console.error('Usage: npm run generate:feature -- <plural-kebab-case-name> [--admin]');
  console.error('Example: npm run generate:feature -- work-orders');
  process.exit(1);
}

const pascal = name
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join('');
const camel = pascal.charAt(0).toLowerCase() + pascal.slice(1);
const singularPascal = pascal.endsWith('ies')
  ? `${pascal.slice(0, -3)}y`
  : pascal.endsWith('s')
    ? pascal.slice(0, -1)
    : pascal;
const title = name
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ');

const featureDir = join(SRC, 'features', camel);
const pageDir = join(SRC, 'app', '[locale]', '(dashboard)', name);
if (existsSync(featureDir) || existsSync(pageDir)) {
  console.error(`Feature "${name}" already exists.`);
  process.exit(1);
}

const item = singularPascal; // e.g. WorkOrder
const files = {
  [join(featureDir, 'types.ts')]: `/** Mirrors the backend response DTO. */
export interface ${item} {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ${pascal}Query {
  page: number;
  limit: number;
  search: string;
}
`,

  [join(featureDir, 'api.ts')]: `import { http, unwrapPaginated } from '@/lib/http/client';
import type { ApiSuccessBody } from '@/lib/http/types';
import type { ${item}, ${pascal}Query } from './types';

export const ${camel}Api = {
  list: ({ page, limit, search }: ${pascal}Query) =>
    unwrapPaginated(
      http.get<ApiSuccessBody<${item}[]>>('/${name}', {
        params: { page, limit, search: search.trim() || undefined },
      }),
    ),
};
`,

  [join(featureDir, 'slice.ts')]:
    `import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/http/types';
import { signedOut } from '../auth/slice';
import type { ${item}, ${pascal}Query } from './types';

export interface ${pascal}State {
  items: ${item}[];
  meta: PaginationMeta | null;
  query: ${pascal}Query;
  loading: boolean;
  error: ApiError | null;
}

export const initial${pascal}State: ${pascal}State = {
  items: [],
  meta: null,
  query: { page: 1, limit: 10, search: '' },
  loading: false,
  error: null,
};

const ${camel}Slice = createSlice({
  name: '${camel}',
  initialState: initial${pascal}State,
  reducers: {
    listRequested(state) {
      state.loading = true;
      state.error = null;
    },
    listLoaded(state, action: PayloadAction<Paginated<${item}>>) {
      state.items = action.payload.items;
      state.meta = action.payload.meta;
      state.loading = false;
    },
    listFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    searchChanged(state, action: PayloadAction<string>) {
      state.query.search = action.payload;
      state.query.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initial${pascal}State);
  },
});

export const { listRequested, listLoaded, listFailed, searchChanged, pageChanged } =
  ${camel}Slice.actions;

export const ${camel}Reducer = ${camel}Slice.reducer;
`,

  [join(featureDir, 'selectors.ts')]: `import type { RootState } from '@/store';

export const select${pascal}State = (state: RootState) => state.${camel};
export const select${pascal}Query = (state: RootState) => state.${camel}.query;
`,

  [join(featureDir, 'saga.ts')]: `import type { SagaIterator } from 'redux-saga';
import { call, debounce, put, select, takeLatest } from 'redux-saga/effects';
import { toApiError } from '@/lib/http/errors';
import type { Paginated } from '@/lib/http/types';
import { ${camel}Api } from './api';
import { select${pascal}Query } from './selectors';
import { listFailed, listLoaded, listRequested, pageChanged, searchChanged } from './slice';
import type { ${item}, ${pascal}Query } from './types';

export function* load${pascal}(): SagaIterator {
  try {
    const query: ${pascal}Query = yield select(select${pascal}Query);
    const result: Paginated<${item}> = yield call(${camel}Api.list, query);
    yield put(listLoaded(result));
  } catch (error) {
    yield put(listFailed(toApiError(error)));
  }
}

function* reload(): SagaIterator {
  yield put(listRequested());
}

export function* ${camel}Saga(): SagaIterator {
  yield takeLatest(listRequested.type, load${pascal});
  yield takeLatest(pageChanged.type, reload);
  yield debounce(400, searchChanged.type, reload);
}
`,

  [join(featureDir, 'components', `${pascal}Table.tsx`)]: `'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Input } from '@/components/atoms';
import { Alert, Pagination } from '@/components/molecules';
import { DataTable, type DataTableColumn } from '@/components/organisms';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { select${pascal}State } from '../selectors';
import { listRequested, pageChanged, searchChanged } from '../slice';
import type { ${item} } from '../types';

export function ${pascal}Table() {
  const t = useTranslations('${camel}');
  const tCommon = useTranslations('common');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { items, meta, query, loading, error } = useAppSelector(select${pascal}State);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  const columns: DataTableColumn<${item}>[] = [
    { key: 'name', header: t('table.name'), cell: (row) => row.name },
    {
      key: 'createdAt',
      header: t('table.createdAt'),
      cell: (row) => format.dateTime(new Date(row.createdAt), { dateStyle: 'medium' }),
    },
  ];

  return (
    <div className="space-y-4">
      <Input
        type="search"
        aria-label={tCommon('search')}
        maxLength={100}
        value={query.search}
        onChange={(event) => dispatch(searchChanged(event.target.value))}
        className="max-w-sm"
      />
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={items}
        getRowKey={(row) => row.id}
        loading={loading}
        emptyMessage={t('table.empty')}
      />
      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          disabled={loading}
          onPageChange={(page) => dispatch(pageChanged(page))}
        />
      )}
    </div>
  );
}
`,

  [join(featureDir, 'index.ts')]: `/** Public API of the ${name} feature. */
export { ${pascal}Table } from './components/${pascal}Table';
export type * from './types';
`,

  [join(pageDir, 'page.tsx')]: `import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/molecules';
${adminOnly ? "import { RoleGate } from '@/features/auth';\n" : ''}import { ${pascal}Table } from '@/features/${camel}';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: '${camel}' });
  return { title: t('title') };
}

export default async function ${pascal}Page({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: '${camel}' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      ${adminOnly ? `<RoleGate roles={['admin']}>\n        <${pascal}Table />\n      </RoleGate>` : `<${pascal}Table />`}
    </>
  );
}
`,
};

for (const [file, content] of Object.entries(files)) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

// ---------- Registration ----------
const registry = join(SRC, 'features', 'registry.ts');
insertAtMarker(
  registry,
  '// <generator:imports>',
  `import { ${camel}Reducer } from './${camel}/slice';\nimport { ${camel}Saga } from './${camel}/saga';`,
);
insertAtMarker(registry, '  // <generator:reducers>', `  ${camel}: ${camel}Reducer,`);
insertAtMarker(registry, '  // <generator:sagas>', `  ${camel}Saga,`);
insertAtMarker(
  join(SRC, 'config', 'navigation.ts'),
  '  // <generator:navigation>',
  `  { labelKey: '${camel}', href: '/${name}'${adminOnly ? ", roles: ['admin']" : ''} },`,
);
insertAtMarker(
  join(SRC, 'config', 'routes.ts'),
  '  // <generator:protected-routes>',
  `  '/${name}',`,
);

// ---------- Translations ----------
const translations = {
  id: {
    subtitle: `Daftar ${title.toLowerCase()}.`,
    caption: `Daftar ${title}`,
    name: 'Nama',
    createdAt: 'Dibuat',
    empty: 'Belum ada data.',
  },
  en: {
    subtitle: `List of ${title.toLowerCase()}.`,
    caption: `${title} list`,
    name: 'Name',
    createdAt: 'Created',
    empty: 'No data yet.',
  },
};
for (const [locale, text] of Object.entries(translations)) {
  const file = join(SRC, 'i18n', 'messages', `${locale}.json`);
  const messages = JSON.parse(readFileSync(file, 'utf8'));
  messages.nav[camel] = title;
  messages[camel] = {
    title,
    subtitle: text.subtitle,
    table: { caption: text.caption, name: text.name, createdAt: text.createdAt, empty: text.empty },
  };
  writeFileSync(file, `${JSON.stringify(messages, null, 2)}\n`);
}

spawnSync(
  process.execPath,
  [
    join(ROOT, 'node_modules', 'prettier', 'bin', 'prettier.cjs'),
    '--write',
    featureDir,
    pageDir,
    '--log-level',
    'warn',
  ],
  { cwd: ROOT, stdio: 'inherit' },
);

console.log(`\nFeature "${name}" created:`);
console.log(`  ${relative(ROOT, featureDir)}`);
console.log(`  ${relative(ROOT, pageDir)}`);
console.log('\nNext steps:');
console.log(`  1. Align src/features/${camel}/types.ts with the backend response DTO.`);
console.log(`  2. Translate the "${camel}" namespace in src/i18n/messages/id.json and en.json.`);
console.log(
  `  3. Add create/update/delete actions to slice.ts + saga.ts when needed (see features/users).`,
);

function insertAtMarker(file, marker, text) {
  const source = readFileSync(file, 'utf8');
  if (!source.includes(marker)) {
    console.error(
      `Marker "${marker.trim()}" not found in ${relative(ROOT, file)} — register manually.`,
    );
    return;
  }
  writeFileSync(file, source.replace(marker, `${text}\n${marker}`));
}
