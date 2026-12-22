'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ButtonHTMLAttributes, Ref } from 'react';
import { SPRING_PRESS } from '@/lib/ease';
import { buttonClassName, type ButtonStyleOptions } from './button-variants';
import { Icon, type IconName } from '../Icon/Icon';
import { Spinner } from '../Spinner/Spinner';

// Handlers whose signature differs between React DOM and motion (motion owns them).
type MotionOwned = 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd' | 'style';

export interface ButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, MotionOwned>,
    Omit<ButtonStyleOptions, 'className' | 'pressEffect'> {
  /** Shows a spinner and disables the button (prevents double submit). */
  loading?: boolean;
  /** Icon before the label; the loading spinner takes its place (no layout shift). */
  startIcon?: IconName;
  /** Icon after the label (e.g. an arrow for "next"). */
  endIcon?: IconName;
  /** Scale while pressed. Default 0.97: reads as feedback, not as a squash. */
  pressScale?: number;
  ref?: Ref<HTMLButtonElement>;
}

const ICON_PX = { sm: 14, md: 16, lg: 18 } as const;

/**
 * Button with BeUI press physics (https://beui.dev): a spring scale on pointer AND keyboard
 * press, colour-only hover. Animations run through the DOM API, never inline `style`
 * attributes, so the strict CSP stays intact. Respects "reduce motion".
 */
export function Button({
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  iconOnly = false,
  loading = false,
  fullWidth = false,
  startIcon,
  endIcon,
  pressScale = 0.97,
  type = 'button',
  disabled,
  className,
  children,
  ref,
  ...props
}: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const inactive = disabled || loading;
  const spinner = <Spinner size="sm" className="motion-safe:animate-pop-in" />;

  return (
    <motion.button
      ref={ref}
      // Default "button" so a button inside a form never submits it by accident.
      type={type}
      disabled={inactive}
      aria-busy={loading || undefined}
      whileTap={reduceMotion || inactive ? undefined : { scale: pressScale }}
      transition={SPRING_PRESS}
      className={buttonClassName({
        variant,
        size,
        shape,
        iconOnly,
        fullWidth,
        pressEffect: 'none',
        className,
      })}
      {...props}
    >
      {iconOnly ? (
        // An icon-only button shows the spinner instead of its icon.
        loading ? (
          spinner
        ) : (
          children
        )
      ) : (
        <>
          {loading ? spinner : startIcon && <Icon name={startIcon} size={ICON_PX[size]} />}
          {children}
          {endIcon && <Icon name={endIcon} size={ICON_PX[size]} />}
        </>
      )}
    </motion.button>
  );
}
