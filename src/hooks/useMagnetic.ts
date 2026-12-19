import { useCallback, useEffect, useRef } from 'react';

export interface UseMagneticOptions {
  strength?: number;
  maxOffset?: number;
  ease?: number;
  disabled?: boolean;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Adds a smooth, GPU-composited magnetic cursor attraction via the standalone
 * CSS `translate` property so existing `transform` hover/active/squash styles
 * continue to compose independently.
 */
export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(
  options: UseMagneticOptions = {}
) {
  const { strength = 0.28, maxOffset = 8, ease = 0.22, disabled = false } = options;

  const elementRef = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const currentRef = useRef({ x: 0, y: 0 });
  const targetRef = useRef({ x: 0, y: 0 });

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = 0;
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = (now: number) => {
      const el = elementRef.current;
      if (!el) {
        stopLoop();
        return;
      }

      const dt = lastFrameRef.current ? Math.min(48, now - lastFrameRef.current) : 16.67;
      lastFrameRef.current = now;
      const alpha = 1 - Math.pow(1 - ease, dt / 16.67);

      const cur = currentRef.current;
      const tgt = targetRef.current;

      cur.x += (tgt.x - cur.x) * alpha;
      cur.y += (tgt.y - cur.y) * alpha;

      const isSettled =
        Math.abs(tgt.x - cur.x) < 0.05 &&
        Math.abs(tgt.y - cur.y) < 0.05;

      if (isSettled && tgt.x === 0 && tgt.y === 0) {
        cur.x = 0;
        cur.y = 0;
        el.style.translate = '';
        stopLoop();
        return;
      }

      el.style.translate = `${cur.x.toFixed(2)}px ${cur.y.toFixed(2)}px`;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [ease, stopLoop]);

  useEffect(() => {
    if (disabled || prefersReducedMotion()) {
      targetRef.current = { x: 0, y: 0 };
      currentRef.current = { x: 0, y: 0 };
      stopLoop();
      if (elementRef.current) {
        elementRef.current.style.translate = '';
      }
    }
  }, [disabled, stopLoop]);

  useEffect(() => {
    return () => {
      stopLoop();
      if (elementRef.current) {
        elementRef.current.style.translate = '';
      }
    };
  }, [stopLoop]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (disabled || e.pointerType === 'touch' || prefersReducedMotion()) return;
      const el = elementRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const restingCenterX = rect.left - currentRef.current.x + rect.width / 2;
      const restingCenterY = rect.top - currentRef.current.y + rect.height / 2;

      let rawX = (e.clientX - restingCenterX) * strength;
      let rawY = (e.clientY - restingCenterY) * strength;

      const magnitude = Math.hypot(rawX, rawY);
      if (magnitude > maxOffset && magnitude > 0) {
        const clampScale = maxOffset / magnitude;
        rawX *= clampScale;
        rawY *= clampScale;
      }

      targetRef.current = { x: rawX, y: rawY };
      startLoop();
    },
    [disabled, maxOffset, startLoop, strength]
  );

  const onPointerLeave = useCallback(() => {
    if (targetRef.current.x === 0 && targetRef.current.y === 0 && currentRef.current.x === 0 && currentRef.current.y === 0) {
      return;
    }
    targetRef.current = { x: 0, y: 0 };
    startLoop();
  }, [startLoop]);

  const onPointerDown = useCallback((e: React.PointerEvent<T>) => {
    if (e.pointerType === 'touch') return;
    targetRef.current = {
      x: targetRef.current.x * 0.65,
      y: targetRef.current.y * 0.65,
    };
  }, []);

  return {
    ref: elementRef,
    magneticProps: {
      onPointerMove,
      onPointerLeave,
      onPointerDown,
    },
  };
}
