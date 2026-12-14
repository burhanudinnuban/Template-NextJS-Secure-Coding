// Global test setup (Vitest + Testing Library, jsdom environment).

// `server-only` throws outside of React Server Components; make it a no-op in unit tests.
vi.mock('server-only', () => ({}));
