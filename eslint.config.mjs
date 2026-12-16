// ESLint flat config.
// Security rules are part of the secure coding standard — never disable them without an
// inline comment explaining why, reviewed in the pull request.
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import security from 'eslint-plugin-security';

// zod must be configured for the strict CSP first (see src/lib/zod.ts).
const ZOD_IMPORT = {
  name: 'zod',
  message: "Import z from '@/lib/zod' (configured for the strict CSP).",
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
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
      'no-restricted-imports': ['error', { paths: [ZOD_IMPORT] }],

      // --- Readability ---
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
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
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    'src/scripts/**',
  ]),
]);
