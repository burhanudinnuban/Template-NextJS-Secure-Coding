// ESLint flat config — strict, type-aware TypeScript + Next.js + security rules.
// VS Code shows problems while typing and fixes + formats on save (.vscode/settings.json).
// Security rules are part of the secure coding standard — never disable them without an
// inline comment explaining why, reviewed in the pull request.
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import security from 'eslint-plugin-security';
import tseslint from 'typescript-eslint';

// zod must be configured for the strict CSP first (see src/lib/zod.ts).
const ZOD_IMPORT = {
  name: 'zod',
  message: "Import z from '@/lib/zod' (configured for the strict CSP).",
};

// Imports that climb two or more folders are hard to read and break when files move.
const NO_DEEP_RELATIVE = {
  regex: String.raw`^(\.\./){2,}`,
  message: "Use the '@/' alias instead of '../../' (e.g. '@/components/atoms', '@/lib/utils').",
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Strictest typescript-eslint presets (type-aware): unsafe `any`, floating/misused promises,
  // unnecessary conditions, non-null assertions, deprecated APIs, ...
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  security.configs.recommended,
  {
    rules: {
      // --- Secure coding ---
      'react/no-danger': 'error', // no dangerouslySetInnerHTML (XSS)
      'react/jsx-no-target-blank': 'error', // target=_blank requires rel=noopener
      'react/jsx-no-script-url': 'error', // no javascript: URLs
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-globals': [
        'error',
        {
          name: 'localStorage',
          message:
            'Do not store sensitive data in Web Storage (readable by XSS). Tokens live in HttpOnly cookies.',
        },
        {
          name: 'sessionStorage',
          message:
            'Do not store sensitive data in Web Storage (readable by XSS). Tokens live in HttpOnly cookies.',
        },
      ],
      'security/detect-object-injection': 'off', // too many false positives with typed TS code
      'no-restricted-imports': ['error', { paths: [ZOD_IMPORT], patterns: [NO_DEEP_RELATIVE] }],

      // --- Readability ---
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      // react-hook-form: <form onSubmit={handleSubmit(...)}> returns a promise by design.
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      // `disabled || loading` is a boolean OR, not a default value.
      '@typescript-eslint/prefer-nullish-coalescing': [
        'error',
        { ignorePrimitives: { boolean: true } },
      ],
      // `while (true)` is the standard redux-saga event loop.
      '@typescript-eslint/no-unnecessary-condition': [
        'error',
        { allowConstantLoopConditions: 'only-allowed-literals' },
      ],
    },
  },
  {
    // Atomic design: shared UI components must stay presentational and reusable.
    files: ['src/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [ZOD_IMPORT],
          patterns: [
            NO_DEEP_RELATIVE,
            {
              group: [
                '@/features',
                '@/features/*',
                '@/store',
                '@/store/*',
                '@/lib/api',
                '@/lib/bff',
              ],
              message:
                'Components in src/components must not depend on features, store or API. Pass data via props.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/lib/zod.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // redux-saga types every `yield` result as `any`; sagas annotate the result explicitly
    // (`const user: User = yield call(api.me)`), which is as strict as the library allows.
    files: ['src/features/**/*.saga.ts', 'src/features/**/*.saga.test.ts'],
    rules: { '@typescript-eslint/no-unsafe-assignment': 'off' },
  },
  {
    // Redux Toolkit: action-only reducers (`logoutRequested() {}`) are handled by sagas.
    files: ['src/features/**/*.slice.ts'],
    rules: { '@typescript-eslint/no-empty-function': 'off' },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: {
      // Vitest globals are enabled (vitest.config.ts). Importing 'vitest' explicitly can load a
      // second copy on Windows (C: vs c: drive letter) and break the suite.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'vitest', message: 'Use the Vitest globals (describe, it, expect, vi).' },
          ],
          patterns: [NO_DEEP_RELATIVE],
        },
      ],
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
  {
    // Config files are plain JavaScript outside the TypeScript project (keep this block last).
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    'src/scripts/**',
  ]),
]);
