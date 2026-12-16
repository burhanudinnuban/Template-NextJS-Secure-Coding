import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Show } from './Show';

describe('Show', () => {
  it('hides the content on the devices that are not listed', () => {
    render(<Show on="mobile">only mobile</Show>);
    const element = screen.getByText('only mobile');
    expect(element.className).toContain('tablet:max-desktop:hidden');
    expect(element.className).toContain('desktop:hidden');
    expect(element.className).not.toContain('max-tablet:hidden');
  });

  it('accepts several devices and a custom element', () => {
    render(
      <Show on={['tablet', 'desktop']} as="span" className="flex">
        wide screens
      </Show>,
    );
    const element = screen.getByText('wide screens');
    expect(element.tagName).toBe('SPAN');
    expect(element.className).toBe('max-tablet:hidden flex');
  });
});
