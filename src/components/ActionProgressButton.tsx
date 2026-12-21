import React, { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { MagneticButton, MagneticButtonProps } from './MagneticButton';

export type ActionProgressStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ActionProgressButtonProps
  extends Omit<MagneticButtonProps, 'onClick'> {
  status?: ActionProgressStatus;
  progress?: number;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  minLoadingMs?: number;
  successDurationMs?: number;
  progressFillClassName?: string;
  progressBarClassName?: string;
  showIcons?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
}

function isPromiseLike(val: unknown): val is Promise<unknown> {
  return (
    typeof val === 'object' &&
    val !== null &&
    typeof (val as Promise<unknown>).then === 'function'
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

export const ActionProgressButton = forwardRef<HTMLButtonElement, ActionProgressButtonProps>(
  (
    {
      status: controlledStatus,
      progress: controlledProgress,
      loadingLabel = 'Working...',
      successLabel = 'Done!',
      errorLabel = 'Failed',
      minLoadingMs = 360,
      successDurationMs = 1500,
      progressFillClassName = 'bg-emerald-500/15 dark:bg-cyan-400/15',
      progressBarClassName = 'bg-emerald-500 dark:bg-cyan-400',
      showIcons = true,
      disabled,
      className = '',
      children,
      onClick,
      ...rest
    },
    forwardedRef
  ) => {
    const [internalStatus, setInternalStatus] = useState<ActionProgressStatus>('idle');
    const [internalProgress, setInternalProgress] = useState<number>(0);

    const rafRef = useRef<number | null>(null);
    const resetTimerRef = useRef<number | null>(null);
    const mountedRef = useRef(true);

    const activeStatus = controlledStatus ?? internalStatus;
    const activeProgress =
      controlledProgress !== undefined
        ? Math.max(0, Math.min(100, controlledProgress))
        : activeStatus === 'success'
        ? 100
        : activeStatus === 'loading'
        ? internalProgress
        : 0;

    const stopProgressLoop = useCallback(() => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }, []);

    const startProgressRamp = useCallback(() => {
      stopProgressLoop();
      if (prefersReducedMotion()) {
        setInternalProgress(65);
        return;
      }
      const startTime = performance.now();
      setInternalProgress(8);

      const tick = (now: number) => {
        if (!mountedRef.current) return;
        const elapsed = now - startTime;
        // Ease asymptotically toward 92% while waiting
        const next = 8 + 84 * (1 - Math.exp(-elapsed / 420));
        setInternalProgress(Math.min(92, next));
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    }, [stopProgressLoop]);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        stopProgressLoop();
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current);
        }
      };
    }, [stopProgressLoop]);

    useEffect(() => {
      if (controlledStatus === 'loading' && controlledProgress === undefined) {
        startProgressRamp();
      } else if (controlledStatus && controlledStatus !== 'loading') {
        stopProgressLoop();
      }
    }, [controlledStatus, controlledProgress, startProgressRamp, stopProgressLoop]);

    const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || activeStatus === 'loading') {
        e.preventDefault();
        return;
      }

      const result = onClick?.(e);
      if (!isPromiseLike(result) || controlledStatus !== undefined) {
        return;
      }

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }

      const startedAt = performance.now();
      setInternalStatus('loading');
      startProgressRamp();

      try {
        await result;
        const elapsed = performance.now() - startedAt;
        if (minLoadingMs > elapsed) {
          await new Promise((resolve) => window.setTimeout(resolve, minLoadingMs - elapsed));
        }
        if (!mountedRef.current) return;
        stopProgressLoop();
        setInternalProgress(100);
        setInternalStatus('success');
      } catch {
        if (!mountedRef.current) return;
        stopProgressLoop();
        setInternalProgress(0);
        setInternalStatus('error');
      }

      resetTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current) return;
        setInternalStatus('idle');
        setInternalProgress(0);
      }, successDurationMs);
    };

    const isLoading = activeStatus === 'loading';
    const isSuccess = activeStatus === 'success';
    const isError = activeStatus === 'error';

    return (
      <MagneticButton
        ref={forwardedRef}
        disabled={Boolean(disabled || isLoading)}
        aria-busy={isLoading || undefined}
        onClick={handleClick}
        className={`relative overflow-hidden ${className}`}
        {...rest}
      >
        {/* Background fill sweep while loading/success */}
        {(isLoading || isSuccess) && (
          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${activeProgress / 100})` }}
            className={`pointer-events-none absolute inset-0 origin-left transition-transform duration-150 ${progressFillClassName}`}
          />
        )}

        {/* Bottom progress bar */}
        {(isLoading || isSuccess) && (
          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${activeProgress / 100})` }}
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] origin-left transition-transform duration-150 ${progressBarClassName}`}
          />
        )}

        {/* Button content */}
        <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
          {isLoading ? (
            <>
              {showIcons && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
              <span>{loadingLabel}</span>
            </>
          ) : isSuccess ? (
            <>
              {showIcons && <Check className="w-3.5 h-3.5 stroke-[2.75] shrink-0" />}
              <span>{successLabel}</span>
            </>
          ) : isError ? (
            <>
              {showIcons && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
              <span>{errorLabel}</span>
            </>
          ) : (
            children
          )}
        </span>
      </MagneticButton>
    );
  }
);

ActionProgressButton.displayName = 'ActionProgressButton';
