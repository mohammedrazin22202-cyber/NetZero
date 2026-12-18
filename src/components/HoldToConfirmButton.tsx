import React, { useCallback, useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '../utils/haptics';

interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  holdDurationMs?: number;
  variant?: 'icon' | 'pill';
  label?: string;
  holdingLabel?: string;
  hintText?: string;
  title?: string;
  ariaLabel?: string;
  className?: string;
  wrapperClassName?: string;
  progressClassName?: string;
  stopPropagation?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
}

const RING_RADIUS = 15;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const HoldToConfirmButton: React.FC<HoldToConfirmButtonProps> = ({
  onConfirm,
  holdDurationMs = 950,
  variant = 'pill',
  label,
  holdingLabel,
  hintText = 'Hold to delete',
  title,
  ariaLabel,
  className = '',
  wrapperClassName = '',
  progressClassName,
  stopPropagation = true,
  disabled = false,
  children,
}) => {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const completedRef = useRef<boolean>(false);
  const hintTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isHoldingRef.current = false;
    setIsHolding(false);
    setProgress(0);
  }, []);

  const triggerEarlyReleaseFeedback = useCallback(() => {
    setShowHint(true);
    setIsShaking(true);

    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);

    hintTimerRef.current = window.setTimeout(() => {
      setShowHint(false);
    }, 1500);

    shakeTimerRef.current = window.setTimeout(() => {
      setIsShaking(false);
    }, 420);
  }, []);

  const cancelHold = useCallback(
    (showReleaseHint: boolean) => {
      const wasHolding = isHoldingRef.current;
      const didComplete = completedRef.current;
      stopAnimation();

      if (wasHolding && !didComplete && showReleaseHint) {
        triggerEarlyReleaseFeedback();
      }
    },
    [stopAnimation, triggerEarlyReleaseFeedback]
  );

  const startHold = useCallback(() => {
    if (disabled || isHoldingRef.current) return;

    completedRef.current = false;
    isHoldingRef.current = true;
    setIsHolding(true);
    setShowHint(false);
    setIsShaking(false);
    setProgress(0);
    startTimeRef.current = performance.now();
    triggerHaptic('light');

    const tick = (now: number) => {
      if (!isHoldingRef.current) return;

      const elapsed = now - startTimeRef.current;
      const nextProgress = Math.min(1, elapsed / holdDurationMs);
      setProgress(nextProgress);

      if (nextProgress >= 1) {
        completedRef.current = true;
        stopAnimation();
        triggerHaptic('medium');
        onConfirmRef.current();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [disabled, holdDurationMs, stopAnimation]);

  useEffect(() => {
    if (!isHolding) return;

    const handleWindowRelease = () => {
      cancelHold(true);
    };

    window.addEventListener('pointerup', handleWindowRelease);
    window.addEventListener('pointercancel', handleWindowRelease);
    return () => {
      window.removeEventListener('pointerup', handleWindowRelease);
      window.removeEventListener('pointercancel', handleWindowRelease);
    };
  }, [isHolding, cancelHold]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation();
    if (disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startHold();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation();
    cancelHold(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation();
    if (isHoldingRef.current) {
      cancelHold(false);
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation();
    cancelHold(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (stopPropagation) e.stopPropagation();
      if (!e.repeat && !isHoldingRef.current) {
        startHold();
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (stopPropagation) e.stopPropagation();
      cancelHold(true);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (stopPropagation) e.stopPropagation();
  };

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
  const tooltipText = isHolding ? 'Keep holding...' : hintText;

  return (
    <div className={`relative inline-flex items-center justify-center ${wrapperClassName || 'shrink-0'}`}>
      {(isHolding || showHint) && (
        <span
          role="status"
          aria-live="polite"
          className={`pointer-events-none absolute bottom-full mb-1.5 right-0 z-50 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-bold shadow-lg border transition-all ${
            isHolding
              ? 'bg-rose-600 text-white border-rose-400/50 shadow-rose-600/30'
              : 'bg-slate-900 dark:bg-slate-800 text-rose-200 border-rose-500/40'
          }`}
        >
          {tooltipText}
        </span>
      )}

      <button
        type="button"
        disabled={disabled}
        title={title || hintText}
        aria-label={ariaLabel || title || label || hintText}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={() => cancelHold(false)}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative select-none touch-none ${
          variant === 'pill' ? 'overflow-hidden' : 'overflow-visible'
        } ${isHolding ? 'scale-95 !opacity-100' : ''} ${
          isShaking ? 'animate-shake !opacity-100' : ''
        } ${className}`}
      >
        {variant === 'pill' && (
          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${progress})` }}
            className={`pointer-events-none absolute inset-0 origin-left transition-none ${
              progressClassName || 'bg-rose-500/25 dark:bg-rose-500/35'
            }`}
          />
        )}

        {variant === 'icon' && isHolding && (
          <>
            <span
              aria-hidden="true"
              style={{
                transform: `scale(${0.4 + progress * 0.6})`,
                opacity: 0.25 + progress * 0.5,
              }}
              className="pointer-events-none absolute inset-0 rounded-full bg-rose-500/25 dark:bg-rose-500/35"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] -rotate-90"
            >
              <circle
                cx="18"
                cy="18"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                className="text-rose-200/60 dark:text-rose-900/60"
              />
              <circle
                cx="18"
                cy="18"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="text-rose-500 dark:text-rose-400"
              />
            </svg>
          </>
        )}

        <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
          {children}
          {variant === 'pill' && (label || holdingLabel) && (
            <span>{isHolding && holdingLabel ? holdingLabel : label}</span>
          )}
        </span>
      </button>
    </div>
  );
};
