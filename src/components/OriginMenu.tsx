import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type OriginMenuPlacement = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start';

export interface OriginMenuProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  preferredPlacement?: OriginMenuPlacement;
  offset?: number;
  viewportPadding?: number;
  matchTriggerWidth?: boolean;
  role?: 'menu' | 'listbox' | 'dialog';
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
}

interface ComputedCoords {
  top: number;
  left: number;
  width?: number;
  originX: number;
  originY: number;
  shiftX: number;
  shiftY: number;
  placedTop: boolean;
}

function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(val, min), max);
}

export const OriginMenu: React.FC<OriginMenuProps> = ({
  isOpen,
  onClose,
  anchorRef,
  preferredPlacement = 'bottom-end',
  offset = 8,
  viewportPadding = 12,
  matchTriggerWidth = false,
  role = 'menu',
  ariaLabel,
  className = '',
  children,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<ComputedCoords | null>(null);

  const computePosition = useCallback(() => {
    const anchorEl = anchorRef.current;
    const menuEl = menuRef.current;
    if (!anchorEl || !menuEl) return;

    const anchorRect = anchorEl.getBoundingClientRect();
    const menuRect = menuEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const effectiveWidth = matchTriggerWidth ? anchorRect.width : menuRect.width;
    const menuHeight = menuRect.height;

    const preferTop = preferredPlacement.startsWith('top');
    const preferEnd = preferredPlacement.endsWith('end');

    const spaceBelow = vh - anchorRect.bottom - offset - viewportPadding;
    const spaceAbove = anchorRect.top - offset - viewportPadding;

    let placedTop = preferTop;
    if (!preferTop && spaceBelow < menuHeight && spaceAbove > spaceBelow) {
      placedTop = true;
    } else if (preferTop && spaceAbove < menuHeight && spaceBelow > spaceAbove) {
      placedTop = false;
    }

    const rawTop = placedTop
      ? anchorRect.top - offset - menuHeight
      : anchorRect.bottom + offset;
    const top = clamp(rawTop, viewportPadding, vh - viewportPadding - menuHeight);

    let rawLeft: number;
    if (matchTriggerWidth) {
      rawLeft = anchorRect.left;
    } else if (preferEnd) {
      rawLeft = anchorRect.right - effectiveWidth;
      if (rawLeft < viewportPadding && anchorRect.left + effectiveWidth <= vw - viewportPadding) {
        rawLeft = anchorRect.left;
      }
    } else {
      rawLeft = anchorRect.left;
      if (rawLeft + effectiveWidth > vw - viewportPadding && anchorRect.right - effectiveWidth >= viewportPadding) {
        rawLeft = anchorRect.right - effectiveWidth;
      }
    }
    const left = clamp(rawLeft, viewportPadding, vw - viewportPadding - effectiveWidth);

    const anchorCenterX = anchorRect.left + anchorRect.width / 2;
    const originX = clamp(anchorCenterX - left, 14, Math.max(14, effectiveWidth - 14));
    const originY = placedTop ? menuHeight : 0;

    const menuCenterX = left + effectiveWidth / 2;
    const shiftX = clamp((anchorCenterX - menuCenterX) * 0.08, -8, 8);
    const shiftY = placedTop ? 6 : -6;

    setCoords({
      top,
      left,
      width: matchTriggerWidth ? anchorRect.width : undefined,
      originX,
      originY,
      shiftX,
      shiftY,
      placedTop,
    });
  }, [anchorRef, matchTriggerWidth, offset, preferredPlacement, viewportPadding]);

  useLayoutEffect(() => {
    if (!isOpen) {
      setCoords(null);
      return;
    }
    computePosition();
  }, [isOpen, computePosition, children]);

  useEffect(() => {
    if (!isOpen) return;

    const handleReposition = () => computePosition();
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (anchorRef.current && anchorRef.current.contains(target)) {
        return;
      }
      if (menuRef.current && !menuRef.current.contains(target)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose, anchorRef, computePosition]);

  if (!isOpen || typeof document === 'undefined') return null;

  const style: React.CSSProperties = coords
    ? {
        position: 'fixed',
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        width: coords.width !== undefined ? `${coords.width}px` : undefined,
        transformOrigin: `${coords.originX}px ${coords.originY}px`,
        ['--origin-shift-x' as string]: `${coords.shiftX.toFixed(1)}px`,
        ['--origin-shift-y' as string]: `${coords.shiftY}px`,
      }
    : {
        position: 'fixed',
        top: '-9999px',
        left: '-9999px',
        visibility: 'hidden',
      };

  return createPortal(
    <div
      ref={menuRef}
      role={role}
      aria-label={ariaLabel}
      data-placement={coords?.placedTop ? 'top' : 'bottom'}
      style={style}
      className={`z-[70] ${coords ? 'animate-origin-menu' : ''} ${className}`}
    >
      {children}
    </div>,
    document.body
  );
};
