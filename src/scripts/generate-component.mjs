#!/usr/bin/env node
/**
 * Scaffolds a shared UI component (atomic design) that already follows the conventions:
 * theme tokens (light/dark), device variants (mobile/tablet/desktop) and a test.
 *
 *   npm run generate:component -- atoms StatusDot
 *   npm run generate:component -- molecules InfoRow
 *   npm run generate:component -- organisms ActivityFeed
 *   npm run generate:component -- templates SettingsTemplate
 *
 * Creates src/components/<level>/<Name>/<Name>.tsx + <Name>.test.tsx (one folder per
 * component; helpers such as variants go in the same folder) and exports it from
 * src/components/<level>/index.ts, so it can be imported as `@/components/<level>`.
 *
 * Which level?
 *   atoms      smallest pieces, no other components inside (Button, Badge)
 *   molecules  a few atoms working together (FormField = Label + Input + message)
 *   organisms  a complete UI section (DataTable, Sidebar, Modal)
 *   templates  page layouts with slots, no real data (DashboardTemplate)
 *
 * Components in src/components stay presentational: data comes in through props. Things
 * that need Redux, the API or business rules belong in src/features/<name>/.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..', '..');
const COMPONENTS = join(ROOT, 'src', 'components');
const LEVELS = ['atoms', 'molecules', 'organisms', 'templates'];

const [level, name] = process.argv.slice(2);
if (!LEVELS.includes(level) || !name || !/^[A-Z][A-Za-z0-9]{1,48}$/.test(name)) {
  console.error(
    'Usage: npm run generate:component -- <atoms|molecules|organisms|templates> <Name>',
  );
  console.error('Example: npm run generate:component -- molecules InfoRow');
  process.exit(1);
}

const componentDir = join(COMPONENTS, level, name);
const componentFile = join(componentDir, `${name}.tsx`);
const testFile = join(componentDir, `${name}.test.tsx`);
const indexFile = join(COMPONENTS, level, 'index.ts');
if (existsSync(componentDir)) {
  console.error(`${relative(ROOT, componentDir)} already exists.`);
  process.exit(1);
}

// ---------- Component templates (one per level) ----------
const header = (types) => `import type { ${types} } from 'react';
import { cn } from '@/lib/utils';`;

const TEMPLATES = {
  atoms: `${header('HTMLAttributes')}

export interface ${name}Props extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'accent';
  size?: 'sm' | 'md';
}

/** Literal class strings (Tailwind only finds complete class names). Tokens: see globals.css. */
const TONES = {
  neutral: 'bg-surface-hover text-fg-soft',
  accent: 'bg-accent-soft text-accent',
};

const SIZES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
};

/**
 * TODO: describe ${name}.
 * Devices: mobile = no prefix, \`tablet:\` from 768px, \`desktop:\` from 1024px.
 */
export function ${name}({ tone = 'neutral', size = 'md', className, ...props }: ${name}Props) {
  return (
    <span
      className={cn('inline-flex items-center rounded-md font-medium', TONES[tone], SIZES[size], className)}
      {...props}
    />
  );
}
`,

  molecules: `${header('ReactNode')}

export interface ${name}Props {
  label: string;
  /** Optional helper text below the label. */
  description?: ReactNode;
  /** Right side (a value, a badge, a button...). */
  children?: ReactNode;
  className?: string;
}

/**
 * TODO: describe ${name}.
 *   mobile          → stacked (label above the content)
 *   tablet, desktop → label left, content right
 */
export function ${name}({ label, description, children, className }: ${name}Props) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-lg border border-line bg-surface p-4',
        'tablet:flex-row tablet:items-center tablet:justify-between',
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg">{label}</p>
        {description && <p className="text-sm text-fg-muted">{description}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
`,

  organisms: `${header('HTMLAttributes, ReactNode')}

export interface ${name}Item {
  id: string;
  title: string;
  description?: string;
}

export interface ${name}Props extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: string;
  items: ${name}Item[];
  /** Shown when \`items\` is empty. */
  emptyMessage: ReactNode;
  /** Right side of the header (buttons, filters...). */
  actions?: ReactNode;
}

/**
 * TODO: describe ${name}.
 *   mobile  → 1 column
 *   tablet  → 2 columns
 *   desktop → 3 columns
 */
export function ${name}({ title, items, emptyMessage, actions, className, ...props }: ${name}Props) {
  return (
    <section
      className={cn('space-y-4 rounded-xl border border-line bg-surface p-5 tablet:p-6', className)}
      {...props}
    >
      <header className="flex flex-col gap-3 tablet:flex-row tablet:items-center tablet:justify-between">
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-fg-muted">{emptyMessage}</p>
      ) : (
        <ul className="grid gap-3 tablet:grid-cols-2 desktop:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border border-line p-4 hover:bg-surface-hover">
              <p className="font-medium text-fg">{item.title}</p>
              {item.description && <p className="text-sm text-fg-muted">{item.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
`,

  templates: `import type { ReactNode } from 'react';

export interface ${name}Props {
  /** Page heading area (e.g. <PageHeader />). */
  header: ReactNode;
  /** Secondary column: below the content on mobile & tablet, on the right on desktop. */
  aside?: ReactNode;
  children: ReactNode;
}

/**
 * TODO: describe ${name}. Templates only arrange slots; pages fill them with features.
 *   mobile, tablet → one column (content, then aside)
 *   desktop        → content (2/3) next to aside (1/3)
 */
export function ${name}({ header, aside, children }: ${name}Props) {
  return (
    <div className="space-y-6">
      {header}
      <div className="grid items-start gap-6 desktop:grid-cols-3">
        <div className="min-w-0 space-y-6 desktop:col-span-2">{children}</div>
        {aside && <aside className="space-y-6">{aside}</aside>}
      </div>
    </div>
  );
}
`,
};

const TESTS = {
  atoms: `render(<${name}>Label</${name}>);
    expect(screen.getByText('Label').textContent).toBeTruthy();`,
  molecules: `render(<${name} label="Label" description="Description" />);
    expect(screen.getByText('Label').textContent).toBeTruthy();
    expect(screen.getByText('Description').textContent).toBeTruthy();`,
  organisms: `render(<${name} title="Title" items={[]} emptyMessage="Nothing here" />);
    expect(screen.getByRole('heading', { name: 'Title' }).textContent).toBeTruthy();
    expect(screen.getByText('Nothing here').textContent).toBeTruthy();`,
  templates: `render(<${name} header={<h1>Title</h1>}>Content</${name}>);
    expect(screen.getByRole('heading', { name: 'Title' }).textContent).toBeTruthy();
    expect(screen.getByText('Content').textContent).toBeTruthy();`,
};

const TEST = `import { render, screen } from '@testing-library/react';
import { ${name} } from './${name}';

describe('${name}', () => {
  it('renders its content', () => {
    ${TESTS[level]}
  });
});
`;

mkdirSync(componentDir);
writeFileSync(componentFile, TEMPLATES[level]);
writeFileSync(testFile, TEST);

// ---------- Export from the level's index.ts (kept alphabetical) ----------
const index = readFileSync(indexFile, 'utf8');
const exportLine = `export * from './${name}/${name}';`;
const lines = index.split('\n');
const exportLines = lines.filter((line) => line.startsWith('export * from '));
const next = exportLines.find((line) => line.localeCompare(exportLine) > 0);
if (next) {
  lines.splice(lines.indexOf(next), 0, exportLine);
} else {
  const last = exportLines.at(-1);
  lines.splice(last ? lines.indexOf(last) + 1 : lines.length, 0, exportLine);
}
writeFileSync(indexFile, lines.join('\n'));

spawnSync(
  process.execPath,
  [
    join(ROOT, 'node_modules', 'prettier', 'bin', 'prettier.cjs'),
    '--write',
    componentFile,
    testFile,
    indexFile,
    '--log-level',
    'warn',
  ],
  { cwd: ROOT, stdio: 'inherit' },
);

console.log(`\nComponent created:`);
console.log(`  ${relative(ROOT, componentFile)}`);
console.log(`  ${relative(ROOT, testFile)}`);
console.log(`  exported from ${relative(ROOT, indexFile)}`);
console.log(`\nUse it: import { ${name} } from '@/components/${level}';`);
console.log('Conventions: docs/COMPONENTS.md (devices, theme tokens, accessibility).');
