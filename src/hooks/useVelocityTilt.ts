import { useCallback, useEffect, useRef } from 'react';

export interface UseVelocityTiltOptions {
  maxTilt?: number;
  velocityScale?: number;
  perspective?: number;
  scaleOnHover?: number;
  ease?: number;
  disabled?: boolean;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/**
 * Computes 3D perspective tilt driven by pointer position + pointer velocity
 * impulse, updating `transform` and `--tilt-sheen-*` CSS vars via rAF.
 */
export function useVelocityTilt<T extends HTMLElement = HTMLDivElement>(
  options: UseVelocityTiltOptions = {}
) {
  const {
    maxTilt = 7,
    velocityScale = 3.2,
    perspective = 900,
    scaleOnHover = 1.012,
    ease = 0.18,
    disabled = false,
  } = options;

  const elementRef = useRef<T | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const currentRef = useRef({ rx: 0, ry: 0, scale: 1, sx: 50, sy: 50, sheen: 0 });
  const targetRef = useRef({ rx: 0, ry: 0, scale: 1, sx: 50, sy: 50, sheen: 0 });
  const velocityImpulseRef = useRef({ vx: 0, vy: 0 });

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = 0;
  }, []);

  const resetStyles = useCallback((el: T | null) => {
    if (!el) return;
    el.style.transform = '';
    el.style.setProperty('--tilt-sheen-opacity', '0');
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
      const velDecay = Math.pow(0.86, dt / 16.67);

      // Decay kinetic velocity impulse smoothly back toward positional rest
      velocityImpulseRef.current.vx *= velDecay;
      velocityImpulseRef.current.vy *= velDecay;

      const cur = currentRef.current;
      const tgt = targetRef.current;

      const desiredRx = clamp(tgt.rx - velocityImpulseRef.current.vy, -maxTilt * 1.35, maxTilt * 1.35);
      const desiredRy = clamp(tgt.ry + velocityImpulseRef.current.vx, -maxTilt * 1.35, maxTilt * 1.35);

      cur.rx += (desiredRx - cur.rx) * alpha;
      cur.ry += (desiredRy - cur.ry) * alpha;
      cur.scale += (tgt.scale - cur.scale) * alpha;
      cur.sx += (tgt.sx - cur.sx) * alpha;
      cur.sy += (tgt.sy - cur.sy) * alpha;
      cur.sheen += (tgt.sheen - cur.sheen) * alpha;

      const isIdle =
        tgt.scale === 1 &&
        Math.abs(cur.rx) < 0.04 &&
        Math.abs(cur.ry) < 0.04 &&
        Math.abs(cur.scale - 1) < 0.0008 &&
        Math.abs(cur.sheen) < 0.005 &&
        Math.abs(velocityImpulseRef.current.vx) < 0.03 &&
        Math.abs(velocityImpulseRef.current.vy) < 0.03;

      if (isIdle) {
        cur.rx = 0;
        cur.ry = 0;
        cur.scale = 1;
        cur.sheen = 0;
        resetStyles(el);
        stopLoop();
        return;
      }

      el.style.transform = `perspective(${perspective}px) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) scale3d(${cur.scale.toFixed(4)}, ${cur.scale.toFixed(4)}, 1)`;
      el.style.setProperty('--tilt-sheen-x', `${cur.sx.toFixed(1)}%`);
      el.style.setProperty('--tilt-sheen-y', `${cur.sy.toFixed(1)}%`);
      el.style.setProperty('--tilt-sheen-opacity', cur.sheen.toFixed(3));

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [ease, maxTilt, perspective, resetStyles, stopLoop]);

  useEffect(() => {
    if (disabled || prefersReducedMotion()) {
      targetRef.current = { rx: 0, ry: 0, scale: 1, sx: 50, sy: 50, sheen: 0 };
      currentRef.current = { rx: 0, ry: 0, scale: 1, sx: 50, sy: 50, sheen: 0 };
      velocityImpulseRef.current = { vx: 0, vy: 0 };
      stopLoop();
      resetStyles(elementRef.current);
    }
  }, [disabled, resetStyles, stopLoop]);

  useEffect(() => {
    return () => {
      stopLoop();
      resetStyles(elementRef.current);
    };
  }, [resetStyles, stopLoop]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (disabled || e.pointerType === 'touch' || prefersReducedMotion()) return;
      const el = elementRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);

      const now = performance.now();
      const prev = lastPointerRef.current;
      if (prev) {
        const dt = Math.max(4, Math.min(64, now - prev.t));
        const vxPxPerMs = (e.clientX - prev.x) / dt;
        const vyPxPerMs = (e.clientY - prev.y) / dt;
        velocityImpulseRef.current.vx = clamp(vxPxPerMs * velocityScale, -maxTilt * 0.9, maxTilt * 0.9);
        velocityImpulseRef.current.vy = clamp(vyPxPerMs * velocityScale, -maxTilt * 0.9, maxTilt * 0.9);
      }
      lastPointerRef.current = { x: e.clientX, y: e.clientY, t: now };

      // Positional base tilt + pointer sheen coordinates
      const baseRx = (0.5 - ny) * (maxTilt * 1.15);
      const baseRy = (nx - 0.5) * (maxTilt * 1.15);

      targetRef.current = {
        rx: baseRx,
        ry: baseRy,
        scale: scaleOnHover,
        sx: nx * 100,
        sy: ny * 100,
        sheen: 0.22,
      };
      startLoop();
    },
    [disabled, maxTilt, scaleOnHover, startLoop, velocityScale]
  );

  const onPointerLeave = useCallback(() => {
    lastPointerRef.current = null;
    targetRef.current = { rx: 0, ry: 0, scale: 1, sx: 50, sy: 50, sheen: 0 };
    startLoop();
  }, [startLoop]);

  const onPointerDown = useCallback((e: React.PointerEvent<T>) => {
    if (disabled || e.pointerType === 'touch' || prefersReducedMotion()) return;
    targetRef.current = {
      ...targetRef.current,
      scale: 0.992,
    };
    startLoop();
  }, [disabled, startLoop]);

  return {
    ref: elementRef,
    tiltProps: {
      onPointerMove,
      onPointerLeave,
      onPointerDown,
    },
  };
}
