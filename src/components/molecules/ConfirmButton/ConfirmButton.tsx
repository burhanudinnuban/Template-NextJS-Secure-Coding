'use client';

import { useEffect, useState } from 'react';
import { Button, type ButtonProps } from '../../atoms/Button';

export interface ConfirmButtonProps extends Omit<ButtonProps, 'onClick'> {
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * Two-step button for destructive actions: the first click asks for confirmation,
 * the second click (within 4 seconds) executes it.
 */
export function ConfirmButton({ confirmLabel, onConfirm, children, ...props }: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) {
      return;
    }
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <Button
      {...props}
      variant={armed ? 'danger' : (props.variant ?? 'secondary')}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}
