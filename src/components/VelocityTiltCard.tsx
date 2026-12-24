import React, { forwardRef } from 'react';
import { useVelocityTilt, UseVelocityTiltOptions } from '../hooks/useVelocityTilt';

export interface VelocityTiltCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  maxTilt?: number;
  velocityScale?: number;
  scaleOnHover?: number;
  tiltDisabled?: boolean;
  showSheen?: boolean;
}

export const VelocityTiltCard = forwardRef<HTMLDivElement, VelocityTiltCardProps>(
  (
    {
      maxTilt = 6.5,
      velocityScale = 3.2,
      scaleOnHover = 1.012,
      tiltDisabled = false,
      showSheen = true,
      className = '',
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      children,
      ...rest
    },
    forwardedRef
  ) => {
    const tiltOptions: UseVelocityTiltOptions = {
      maxTilt,
      velocityScale,
      scaleOnHover,
      disabled: tiltDisabled,
    };

    const { ref: tiltRef, tiltProps } = useVelocityTilt<HTMLDivElement>(tiltOptions);

    const setRefs = (node: HTMLDivElement | null) => {
      tiltRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    return (
      <div
        ref={setRefs}
        onPointerMove={(e) => {
          tiltProps.onPointerMove(e);
          onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          tiltProps.onPointerLeave();
          onPointerLeave?.(e);
        }}
        onPointerDown={(e) => {
          tiltProps.onPointerDown(e);
          onPointerDown?.(e);
        }}
        className={`velocity-tilt-card relative overflow-hidden ${className}`}
        {...rest}
      >
        {children}
        {showSheen && (
          <div
            aria-hidden="true"
            className="velocity-tilt-sheen pointer-events-none absolute inset-0 rounded-[inherit] z-20"
          />
        )}
      </div>
    );
  }
);

VelocityTiltCard.displayName = 'VelocityTiltCard';
