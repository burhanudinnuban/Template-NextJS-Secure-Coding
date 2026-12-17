import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';
import { buttonClassName } from './button-variants';

describe('Button', () => {
  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('type')).toBe('button');
  });

  it('is disabled and busy while loading (prevents double submit)', () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: /save/i });

    fireEvent.click(button);

    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps the accessible name of an icon-only button', () => {
    render(
      <Button iconOnly aria-label="Delete">
        <svg aria-hidden="true" />
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toBeTruthy();
  });

  it('swaps the start icon for the spinner while loading (no layout shift)', () => {
    const { container, rerender } = render(<Button startIcon="plus">Add</Button>);
    expect(container.querySelectorAll('svg')).toHaveLength(1);
    expect(screen.queryByRole('status')).toBeNull();

    rerender(
      <Button startIcon="plus" loading>
        Add
      </Button>,
    );
    expect(screen.getByRole('status')).toBeTruthy();
    expect(container.querySelectorAll('button > svg')).toHaveLength(0);
  });

  it('lets a caller class override the default of the same kind', () => {
    const classes = buttonClassName({ size: 'md', className: 'h-12 px-8' }).split(' ');

    expect(classes).toContain('h-12');
    expect(classes).toContain('px-8');
    expect(classes).not.toContain('h-10');
    expect(classes).not.toContain('px-4');
  });

  it('uses the CSS press effect for links but not for the motion button', () => {
    expect(buttonClassName().split(' ')).toContain('press');
    render(<Button>Go</Button>);
    expect(screen.getByRole('button', { name: 'Go' }).className.split(' ')).not.toContain('press');
  });
});
