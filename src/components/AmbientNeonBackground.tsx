import React from 'react';

interface AmbientNeonBackgroundProps {
  theme?: 'dark' | 'light';
}

interface FloatingOrbConfig {
  id: string;
  size: number;
  position: React.CSSProperties;
  animationClass: 'animate-orb-a' | 'animate-orb-b' | 'animate-orb-c';
  duration: string;
  delay: string;
  blur: string;
  dark: {
    background: string;
    boxShadow: string;
    borderColor: string;
  };
  light: {
    background: string;
    boxShadow: string;
    borderColor: string;
  };
}

const FLOATING_ORBS: FloatingOrbConfig[] = [
  {
    id: 'orb-top-left',
    size: 112,
    position: { top: '8%', left: '16%' },
    animationClass: 'animate-orb-a',
    duration: '19s',
    delay: '-3s',
    blur: '0.5px',
    dark: {
      background:
        'radial-gradient(circle at 30% 28%, rgba(224, 252, 255, 0.8) 0%, rgba(0, 240, 255, 0.42) 32%, rgba(139, 92, 246, 0.16) 68%, rgba(0, 240, 255, 0.02) 100%)',
      boxShadow:
        '0 0 38px rgba(0, 240, 255, 0.35), inset 0 0 18px rgba(255, 255, 255, 0.28)',
      borderColor: 'rgba(165, 243, 252, 0.32)',
    },
    light: {
      background:
        'radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.92) 0%, rgba(56, 189, 248, 0.45) 35%, rgba(186, 230, 253, 0.18) 70%, transparent 100%)',
      boxShadow:
        '0 0 34px rgba(56, 189, 248, 0.32), inset 0 0 16px rgba(255, 255, 255, 0.65)',
      borderColor: 'rgba(125, 211, 252, 0.45)',
    },
  },
  {
    id: 'orb-top-right',
    size: 136,
    position: { top: '12%', right: '7%' },
    animationClass: 'animate-orb-b',
    duration: '23s',
    delay: '-8s',
    blur: '1px',
    dark: {
      background:
        'radial-gradient(circle at 32% 28%, rgba(245, 208, 254, 0.72) 0%, rgba(168, 85, 247, 0.42) 34%, rgba(88, 28, 135, 0.16) 70%, transparent 100%)',
      boxShadow:
        '0 0 42px rgba(168, 85, 247, 0.38), inset 0 0 20px rgba(232, 121, 249, 0.26)',
      borderColor: 'rgba(216, 180, 254, 0.28)',
    },
    light: {
      background:
        'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.9) 0%, rgba(192, 132, 252, 0.42) 36%, rgba(233, 213, 255, 0.18) 72%, transparent 100%)',
      boxShadow:
        '0 0 36px rgba(192, 132, 252, 0.3), inset 0 0 18px rgba(255, 255, 255, 0.65)',
      borderColor: 'rgba(192, 132, 252, 0.4)',
    },
  },
  {
    id: 'orb-mid-left',
    size: 46,
    position: { top: '44%', left: '5%' },
    animationClass: 'animate-orb-c',
    duration: '16s',
    delay: '-5s',
    blur: '0px',
    dark: {
      background:
        'radial-gradient(circle at 30% 30%, rgba(255, 240, 255, 0.85) 0%, rgba(232, 121, 249, 0.5) 36%, rgba(168, 85, 247, 0.18) 72%, transparent 100%)',
      boxShadow:
        '0 0 24px rgba(232, 121, 249, 0.42), inset 0 0 10px rgba(255, 255, 255, 0.35)',
      borderColor: 'rgba(245, 208, 254, 0.38)',
    },
    light: {
      background:
        'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.95) 0%, rgba(251, 146, 60, 0.48) 38%, rgba(254, 215, 170, 0.2) 74%, transparent 100%)',
      boxShadow:
        '0 0 22px rgba(251, 146, 60, 0.35), inset 0 0 10px rgba(255, 255, 255, 0.7)',
      borderColor: 'rgba(253, 186, 116, 0.5)',
    },
  },
  {
    id: 'orb-center-top',
    size: 58,
    position: { top: '28%', left: '52%' },
    animationClass: 'animate-orb-b',
    duration: '21s',
    delay: '-11s',
    blur: '0px',
    dark: {
      background:
        'radial-gradient(circle at 30% 26%, rgba(224, 242, 254, 0.82) 0%, rgba(56, 189, 248, 0.42) 34%, rgba(139, 92, 246, 0.18) 70%, transparent 100%)',
      boxShadow:
        '0 0 28px rgba(56, 189, 248, 0.38), inset 0 0 12px rgba(255, 255, 255, 0.3)',
      borderColor: 'rgba(125, 211, 252, 0.35)',
    },
    light: {
      background:
        'radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.92) 0%, rgba(168, 85, 247, 0.34) 36%, rgba(56, 189, 248, 0.16) 72%, transparent 100%)',
      boxShadow:
        '0 0 24px rgba(168, 85, 247, 0.25), inset 0 0 12px rgba(255, 255, 255, 0.65)',
      borderColor: 'rgba(192, 132, 252, 0.42)',
    },
  },
  {
    id: 'orb-bottom-left',
    size: 92,
    position: { bottom: '16%', left: '20%' },
    animationClass: 'animate-orb-c',
    duration: '25s',
    delay: '-14s',
    blur: '0.5px',
    dark: {
      background:
        'radial-gradient(circle at 32% 28%, rgba(237, 233, 254, 0.72) 0%, rgba(139, 92, 246, 0.42) 36%, rgba(0, 240, 255, 0.12) 72%, transparent 100%)',
      boxShadow:
        '0 0 34px rgba(139, 92, 246, 0.35), inset 0 0 16px rgba(255, 255, 255, 0.24)',
      borderColor: 'rgba(196, 181, 253, 0.28)',
    },
    light: {
      background:
        'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.9) 0%, rgba(251, 146, 60, 0.42) 38%, rgba(192, 132, 252, 0.18) 72%, transparent 100%)',
      boxShadow:
        '0 0 30px rgba(251, 146, 60, 0.28), inset 0 0 14px rgba(255, 255, 255, 0.65)',
      borderColor: 'rgba(253, 186, 116, 0.42)',
    },
  },
  {
    id: 'orb-bottom-right',
    size: 108,
    position: { bottom: '14%', right: '14%' },
    animationClass: 'animate-orb-a',
    duration: '22s',
    delay: '-6s',
    blur: '0.5px',
    dark: {
      background:
        'radial-gradient(circle at 30% 28%, rgba(207, 250, 254, 0.78) 0%, rgba(0, 240, 255, 0.38) 34%, rgba(168, 85, 247, 0.16) 72%, transparent 100%)',
      boxShadow:
        '0 0 36px rgba(0, 240, 255, 0.32), inset 0 0 18px rgba(255, 255, 255, 0.25)',
      borderColor: 'rgba(103, 232, 249, 0.3)',
    },
    light: {
      background:
        'radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.92) 0%, rgba(56, 189, 248, 0.38) 36%, rgba(251, 146, 60, 0.18) 74%, transparent 100%)',
      boxShadow:
        '0 0 32px rgba(56, 189, 248, 0.26), inset 0 0 16px rgba(255, 255, 255, 0.65)',
      borderColor: 'rgba(125, 211, 252, 0.42)',
    },
  },
];

export const FloatingOrbs: React.FC<AmbientNeonBackgroundProps> = ({
  theme = 'dark',
}) => {
  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none print:hidden"
    >
      {FLOATING_ORBS.map((orb) => {
        const palette = isLight ? orb.light : orb.dark;
        return (
          <div
            key={orb.id}
            className={`floating-orb ${orb.animationClass} absolute rounded-full border transition-colors duration-500`}
            style={
              {
                ...orb.position,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                background: palette.background,
                boxShadow: palette.boxShadow,
                borderColor: palette.borderColor,
                filter: orb.blur === '0px' ? undefined : `blur(${orb.blur})`,
                opacity: isLight ? 0.78 : 0.72,
                '--orb-duration': orb.duration,
                '--orb-delay': orb.delay,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};

export const AmbientNeonBackground: React.FC<AmbientNeonBackgroundProps> = ({
  theme = 'dark',
}) => {
  const isLight = theme === 'light';

  return (
    <div className="ambient-neon-bg fixed inset-0 pointer-events-none overflow-hidden z-0 select-none transition-opacity duration-500 print:hidden">
      {/* Ambient radial glow points */}
      {/* 1. Top-Left: Powder Blue */}
      <div 
        className="absolute -top-[12%] -left-[8%] w-[680px] h-[680px] rounded-full blur-[140px] transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(56, 189, 248, 0.45) 0%, rgba(186, 230, 253, 0.25) 50%, transparent 80%)'
            : 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, rgba(139, 92, 246, 0.2) 50%, transparent 80%)',
          opacity: isLight ? 0.7 : 0.5,
        }}
      />

      {/* 2. Top-Right: Soft Lavender */}
      <div 
        className="absolute top-[15%] right-[5%] w-[550px] h-[550px] rounded-full blur-[150px] transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(192, 132, 252, 0.4) 0%, rgba(233, 213, 255, 0.25) 60%, transparent 80%)'
            : 'radial-gradient(circle, rgba(0, 240, 255, 0.3) 0%, rgba(168, 85, 247, 0.15) 60%, transparent 80%)',
          opacity: isLight ? 0.65 : 0.35,
        }}
      />

      {/* 3. Bottom-Left: Powder Blue & Warm Sunset Peach Blend */}
      <div 
        className="absolute -bottom-[12%] -left-[6%] w-[700px] h-[700px] rounded-full blur-[160px] transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(125, 211, 252, 0.4) 0%, rgba(254, 215, 170, 0.3) 60%, transparent 85%)'
            : 'radial-gradient(circle, rgba(168, 85, 247, 0.45) 0%, rgba(0, 240, 255, 0.25) 60%, transparent 85%)',
          opacity: isLight ? 0.6 : 0.45,
        }}
      />

      {/* 4. Bottom-Right: Warm Sunset Peach */}
      <div 
        className="absolute -bottom-[18%] -right-[8%] w-[750px] h-[750px] rounded-full blur-[170px] transition-all duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(251, 146, 60, 0.45) 0%, rgba(254, 215, 170, 0.25) 50%, transparent 80%)'
            : 'radial-gradient(circle, rgba(0, 240, 255, 0.4) 0%, rgba(168, 85, 247, 0.22) 50%, transparent 80%)',
          opacity: isLight ? 0.7 : 0.4,
        }}
      />

      {/* Bioluminescent organic curved neon tubes / glass loops */}
      <svg
        viewBox="0 0 1920 1080"
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="neonLeftRibbonExact" x1="0%" y1="0%" x2="60%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#38bdf8' : '#c084fc'} stopOpacity={isLight ? 0.85 : 0.95} />
            <stop offset="30%" stopColor={isLight ? '#c084fc' : '#a855f7'} stopOpacity={isLight ? 0.8 : 0.85} />
            <stop offset="65%" stopColor={isLight ? '#fb923c' : '#00f0ff'} stopOpacity={isLight ? 0.85 : 0.9} />
            <stop offset="100%" stopColor={isLight ? '#38bdf8' : '#c084fc'} stopOpacity={isLight ? 0.5 : 0.6} />
          </linearGradient>

          <linearGradient id="neonLeftLoopExact" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? '#38bdf8' : '#00f0ff'} stopOpacity={isLight ? 0.85 : 0.95} />
            <stop offset="50%" stopColor={isLight ? '#c084fc' : '#a855f7'} stopOpacity={isLight ? 0.8 : 0.85} />
            <stop offset="100%" stopColor={isLight ? '#fb923c' : '#e879f9'} stopOpacity={isLight ? 0.85 : 0.9} />
          </linearGradient>

          <linearGradient id="neonBottomRightWaveExact" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isLight ? '#fb923c' : '#00f0ff'} stopOpacity={isLight ? 0.85 : 0.95} />
            <stop offset="45%" stopColor={isLight ? '#38bdf8' : '#38bdf8'} stopOpacity={isLight ? 0.8 : 0.8} />
            <stop offset="80%" stopColor={isLight ? '#c084fc' : '#a855f7'} stopOpacity={isLight ? 0.8 : 0.85} />
            <stop offset="100%" stopColor={isLight ? '#fb923c' : '#c084fc'} stopOpacity={isLight ? 0.5 : 0.5} />
          </linearGradient>

          <filter id="intenseNeonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="22" result="blurWide" />
            <feGaussianBlur stdDeviation="10" result="blurMid" />
            <feGaussianBlur stdDeviation="3.5" result="blurSharp" />
            <feMerge>
              <feMergeNode in="blurWide" />
              <feMergeNode in="blurMid" />
              <feMergeNode in="blurSharp" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Top-left to middle-left curved ribbon wrapping outside sidebar */}
        <path
          d="M 290,0 C 230,40 180,90 170,180 C 158,280 220,380 180,510 C 150,600 50,660 30,780"
          fill="none"
          stroke="url(#neonLeftRibbonExact)"
          strokeWidth="4.5"
          filter="url(#intenseNeonGlow)"
          opacity={isLight ? 0.85 : 0.9}
        />

        {/* 2. Bottom-left organic loop wrapping behind NetZero Pro card */}
        <path
          d="M 0,640 C 140,650 240,730 250,840 C 258,940 140,1020 0,1040"
          fill="none"
          stroke="url(#neonLeftLoopExact)"
          strokeWidth="5"
          filter="url(#intenseNeonGlow)"
          opacity={isLight ? 0.9 : 0.95}
        />

        {/* 3. Bottom-right sweeping wave under Friends card */}
        <path
          d="M 1050,1080 C 1140,960 1300,940 1460,990 C 1600,1030 1760,980 1920,890"
          fill="none"
          stroke="url(#neonBottomRightWaveExact)"
          strokeWidth="5"
          filter="url(#intenseNeonGlow)"
          opacity={isLight ? 0.9 : 0.95}
        />
      </svg>

      {/* Subtle floating luminous glass orbs */}
      <FloatingOrbs theme={theme} />
    </div>
  );
};
