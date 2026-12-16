import { apiVersionBase } from './api';

describe('apiVersionBase', () => {
  it('swaps the version of the default base path', () => {
    expect(apiVersionBase(2)).toBe('/api/v2');
    expect(apiVersionBase(1)).toBe('/api/v1');
  });

  it.each([0, -1, 1.5, 100])('rejects invalid version %s', (version) => {
    expect(() => apiVersionBase(version)).toThrow('Invalid API version');
  });
});
