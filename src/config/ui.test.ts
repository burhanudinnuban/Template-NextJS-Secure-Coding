import { describe, expect, it } from 'vitest';
import { deviceForWidth } from './ui';

describe('deviceForWidth', () => {
  it.each([
    [320, 'mobile'],
    [767, 'mobile'],
    [768, 'tablet'],
    [1023, 'tablet'],
    [1024, 'desktop'],
    [1920, 'desktop'],
  ] as const)('%i px is %s', (width, device) => {
    expect(deviceForWidth(width)).toBe(device);
  });
});
