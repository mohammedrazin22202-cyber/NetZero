import React, { useId, useState } from 'react';
import { triggerHaptic } from '../utils/haptics';

export interface LiquidHeartButtonProps {
  isLiked: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md';
  stopPropagation?: boolean;
  ariaLabel?: string;
  title?: string;
  className?: string;
}

const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

export const LiquidHeartButton: React.FC<LiquidHeartButtonProps> = ({
  isLiked,
  onToggle,
  size = 'md',
  stopPropagation = true,
  ariaLabel = 'Toggle favorite',
  title,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `liquid-heart-clip-${uid}`;
  const gradId = `liquid-heart-grad-${uid}`;
  const waveGradId = `liquid-heart-wave-${uid}`;

  const [burstKey, setBurstKey] = useState(0);
  const [isPopping, setIsPopping] = useState(false);

  const dims = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const iconDims = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) e.stopPropagation();
    const nextLiked = !isLiked;
    triggerHaptic(nextLiked ? 'success' : 'light');
    if (nextLiked) {
      setBurstKey((k) => k + 1);
      setIsPopping(true);
      window.setTimeout(() => setIsPopping(false), 450);
    }
    onToggle();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isLiked}
      aria-label={ariaLabel}
      title={title ?? (isLiked ? 'Remove favorite' : 'Mark as favorite')}
      className={`group/heart relative inline-flex items-center justify-center rounded-full transition-all active:scale-90 ${dims} ${
        isLiked
          ? 'bg-rose-500/15 dark:bg-fuchsia-500/20 border border-rose-400/50 dark:border-pink-400/50 shadow-[0_0_14px_rgba(244,63,94,0.3)] dark:shadow-[0_0_16px_rgba(236,72,153,0.45)]'
          : 'bg-white/70 dark:bg-white/[0.04] border border-purple-200/70 dark:border-purple-500/25 hover:border-rose-300 dark:hover:border-pink-400/50 hover:bg-rose-50/70 dark:hover:bg-pink-500/10'
      } ${className}`}
    >
      {/* Burst droplet sparks when liked */}
      {isLiked && burstKey > 0 && (
        <span
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="liquid-heart-ring absolute inset-0 rounded-full border border-rose-400/70 dark:border-pink-400/70" />
        </span>
      )}

      <svg
        viewBox="0 0 24 24"
        className={`${iconDims} overflow-visible transition-transform duration-300 ${
          isPopping ? 'liquid-heart-pop' : 'group-hover/heart:scale-110'
        }`}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={HEART_PATH} />
          </clipPath>

          <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="55%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>

          <linearGradient id={waveGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#f472b6" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Liquid fill clipped inside the heart silhouette */}
        <g clipPath={`url(#${clipId})`}>
          {/* Base liquid level: rises from bottom (y=24) to full (y=0) */}
          <g
            className="liquid-heart-level transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: isLiked ? 'translateY(0px)' : 'translateY(21px)',
            }}
          >
            {/* Primary liquid body */}
            <rect x="-2" y="4" width="28" height="24" fill={`url(#${gradId})`} />

            {/* Animated back wave crest */}
            <path
              d="M -24 5 Q -18 1 -12 5 T 0 5 T 12 5 T 24 5 T 36 5 T 48 5 L 48 26 L -24 26 Z"
              fill={`url(#${waveGradId})`}
              opacity="0.7"
              className="liquid-wave-back"
            />

            {/* Animated front wave crest */}
            <path
              d="M -24 6 Q -18 9 -12 6 T 0 6 T 12 6 T 24 6 T 36 6 T 48 6 L 48 26 L -24 26 Z"
              fill={`url(#${gradId})`}
              className="liquid-wave-front"
            />

            {/* Subtle rising micro-bubbles when filled */}
            {isLiked && (
              <>
                <circle cx="8" cy="14" r="1.1" fill="#ffffff" opacity="0.65" className="liquid-bubble-a" />
                <circle cx="15" cy="12" r="0.9" fill="#ffffff" opacity="0.55" className="liquid-bubble-b" />
              </>
            )}
          </g>
        </g>

        {/* Crisp heart stroke outline */}
        <path
          d={HEART_PATH}
          fill="none"
          stroke={isLiked ? '#fb7185' : 'currentColor'}
          strokeWidth={isLiked ? 1.7 : 1.9}
          strokeLinejoin="round"
          className={
            isLiked
              ? 'text-rose-500 dark:text-pink-400'
              : 'text-slate-400 dark:text-slate-400 group-hover/heart:text-rose-500 dark:group-hover/heart:text-pink-400 transition-colors'
          }
        />
      </svg>
    </button>
  );
};
