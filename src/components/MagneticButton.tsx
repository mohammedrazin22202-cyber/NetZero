import React, { forwardRef } from 'react';
import { useMagnetic, UseMagneticOptions } from '../hooks/useMagnetic';

export interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  magneticStrength?: number;
  magneticMaxOffset?: number;
  magneticEase?: number;
  magneticDisabled?: boolean;
}

export const MagneticButton = forwardRef<HTMLButtonElement, MagneticButtonProps>(
  (
    {
      magneticStrength,
      magneticMaxOffset,
      magneticEase,
      magneticDisabled = false,
      className = '',
      type = 'button',
      disabled,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      children,
      ...rest
    },
    forwardedRef
  ) => {
    const magneticOptions: UseMagneticOptions = {
      strength: magneticStrength,
      maxOffset: magneticMaxOffset,
      ease: magneticEase,
      disabled: Boolean(disabled || magneticDisabled),
    };

    const { ref: magneticRef, magneticProps } = useMagnetic<HTMLButtonElement>(magneticOptions);

    const setRefs = (node: HTMLButtonElement | null) => {
      magneticRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    return (
      <button
        ref={setRefs}
        type={type}
        disabled={disabled}
        onPointerMove={(e) => {
          magneticProps.onPointerMove(e);
          onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          magneticProps.onPointerLeave();
          onPointerLeave?.(e);
        }}
        onPointerDown={(e) => {
          magneticProps.onPointerDown(e);
          onPointerDown?.(e);
        }}
        className={`magnetic-btn ${className}`}
        {...rest}
      >
        {children}
      </button>
    );
  }
);

MagneticButton.displayName = 'MagneticButton';
