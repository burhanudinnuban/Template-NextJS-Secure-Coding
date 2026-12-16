import { afterEach, describe, expect, it } from 'vitest';
import {
  applyThemePreference,
  parseThemePreference,
  readThemePreference,
  themeClassName,
} from './theme';

describe('parseThemePreference', () => {
  it('accepts only the allow-listed values', () => {
    expect(parseThemePreference('light')).toBe('light');
    expect(parseThemePreference('dark')).toBe('dark');
  });

  it('falls back to "system" for anything else', () => {
    for (const value of [undefined, null, '', 'system', 'DARK', 'dark x', '"><script>']) {
      expect(parseThemePreference(value)).toBe('system');
    }
  });
});

describe('themeClassName', () => {
  it('has no class for "system" so the OS setting decides', () => {
    expect(themeClassName('system')).toBeUndefined();
    expect(themeClassName('dark')).toBe('dark');
  });
});

describe('applyThemePreference', () => {
  afterEach(() => {
    applyThemePreference('system');
  });

  it('stores the choice in a cookie and sets the class on <html>', () => {
    applyThemePreference('dark');
    expect(readThemePreference()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    applyThemePreference('light');
    expect(readThemePreference()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.classList.contains('light')).toBe(true);
  });

  it('"system" removes the cookie and the class', () => {
    applyThemePreference('dark');
    applyThemePreference('system');
    expect(readThemePreference()).toBe('system');
    expect(document.documentElement.className).toBe('');
  });
});
