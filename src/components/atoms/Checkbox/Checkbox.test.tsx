import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Checkbox } from './Checkbox';
import { Switch } from '../Switch/Switch';

describe('Checkbox', () => {
  it('stays a native checkbox (forms and react-hook-form keep working)', () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(
      <label>
        <Checkbox ref={ref} name="terms" onChange={onChange} />
        Accept
      </label>,
    );
    const box = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Accept' });

    fireEvent.click(box);

    expect(ref.current).toBe(box);
    expect(box.checked).toBe(true);
    expect(box.name).toBe('terms');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('sets the indeterminate DOM property and clears it again', () => {
    const { rerender } = render(<Checkbox aria-label="All" indeterminate />);
    const box = screen.getByRole<HTMLInputElement>('checkbox', { name: 'All' });
    expect(box.indeterminate).toBe(true);

    rerender(<Checkbox aria-label="All" indeterminate={false} />);
    expect(box.indeterminate).toBe(false);
  });

  it('puts layout classes on the wrapper, not on the input', () => {
    render(<Checkbox aria-label="Box" className="mt-0.5" />);
    const box = screen.getByRole('checkbox', { name: 'Box' });

    expect(box.parentElement?.className).toContain('mt-0.5');
    expect(box.className).not.toContain('mt-0.5');
  });
});

describe('Switch', () => {
  it('is a native checkbox exposed as a switch', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch ref={ref} aria-label="Notifications" />);
    const toggle = screen.getByRole<HTMLInputElement>('switch', { name: 'Notifications' });

    fireEvent.click(toggle);

    expect(ref.current).toBe(toggle);
    expect(toggle.type).toBe('checkbox');
    expect(toggle.checked).toBe(true);
  });

  it('passes the disabled and checked state to the native input', () => {
    render(<Switch aria-label="Locked" disabled defaultChecked />);
    const toggle = screen.getByRole<HTMLInputElement>('switch', { name: 'Locked' });

    expect(toggle.disabled).toBe(true);
    expect(toggle.checked).toBe(true);
  });
});
