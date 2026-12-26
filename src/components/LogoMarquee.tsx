import React from 'react';

interface MarqueeItem {
  id: string;
  name: string;
  tag: string;
  accentDark: string;
  accentLight: string;
  icon: React.ReactNode;
}

const MARQUEE_ITEMS: MarqueeItem[] = [
  {
    id: 'upi',
    name: 'UPI',
    tag: 'Instant',
    accentDark: 'dark:group-hover:text-cyan-300 dark:group-hover:border-cyan-400/50 dark:group-hover:shadow-[0_0_20px_rgba(0,240,255,0.22)]',
    accentLight: 'group-hover:text-sky-600 group-hover:border-sky-300 group-hover:shadow-[0_6px_18px_rgba(56,189,248,0.2)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 18L10 6l3 6-4 6z" />
        <path d="M12 18l5-12 2 4-3 8z" />
      </svg>
    ),
  },
  {
    id: 'gpay',
    name: 'Google Pay',
    tag: 'Tap & Pay',
    accentDark: 'dark:group-hover:text-sky-300 dark:group-hover:border-sky-400/50 dark:group-hover:shadow-[0_0_20px_rgba(56,189,248,0.22)]',
    accentLight: 'group-hover:text-blue-600 group-hover:border-blue-300 group-hover:shadow-[0_6px_18px_rgba(59,130,246,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.5 12h-7.5v3h4.2a4.5 4.5 0 1 1-1.3-5.2l2.1-2.1A7.5 7.5 0 1 0 19.5 12z" />
      </svg>
    ),
  },
  {
    id: 'applepay',
    name: 'Apple Pay',
    tag: 'Wallet',
    accentDark: 'dark:group-hover:text-purple-200 dark:group-hover:border-purple-400/50 dark:group-hover:shadow-[0_0_20px_rgba(168,85,247,0.22)]',
    accentLight: 'group-hover:text-slate-900 group-hover:border-slate-300 group-hover:shadow-[0_6px_18px_rgba(100,116,139,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M16.5 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8s-1.6-.7-2.7-.7c-1.4 0-2.7.8-3.4 2-1.4 2.5-.4 6.2 1 8.2.7 1 1.5 2.1 2.5 2 1 0 1.4-.6 2.6-.6s1.5.6 2.6.6c1.1 0 1.8-1 2.4-2 .8-1.1 1.1-2.2 1.1-2.2 0 0-1.8-.7-1.8-3.2zM14.4 6.4c.5-.7.9-1.6.8-2.5-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.5-.8 2.4.9.1 1.8-.4 2.3-1.1z" />
      </svg>
    ),
  },
  {
    id: 'paypal',
    name: 'PayPal',
    tag: 'Global',
    accentDark: 'dark:group-hover:text-cyan-300 dark:group-hover:border-cyan-400/50 dark:group-hover:shadow-[0_0_20px_rgba(0,240,255,0.22)]',
    accentLight: 'group-hover:text-indigo-600 group-hover:border-indigo-300 group-hover:shadow-[0_6px_18px_rgba(99,102,241,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 19l1.8-11h4.7a3.2 3.2 0 0 1 3.1 3.8A3.6 3.6 0 0 1 13 14.8h-2.6L9.7 19H7z" />
        <path d="M10.5 14.8l1.1-6.8h3.9a3 3 0 0 1 2.9 3.6A3.4 3.4 0 0 1 15 14.5" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'venmo',
    name: 'Venmo',
    tag: 'P2P',
    accentDark: 'dark:group-hover:text-sky-300 dark:group-hover:border-sky-400/50 dark:group-hover:shadow-[0_0_20px_rgba(56,189,248,0.22)]',
    accentLight: 'group-hover:text-sky-600 group-hover:border-sky-300 group-hover:shadow-[0_6px_18px_rgba(14,165,233,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 6l4.2 12 6.8-12" />
      </svg>
    ),
  },
  {
    id: 'visa',
    name: 'Visa',
    tag: 'Cards',
    accentDark: 'dark:group-hover:text-indigo-300 dark:group-hover:border-indigo-400/50 dark:group-hover:shadow-[0_0_20px_rgba(129,140,248,0.22)]',
    accentLight: 'group-hover:text-indigo-700 group-hover:border-indigo-300 group-hover:shadow-[0_6px_18px_rgba(79,70,229,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
        <path d="M2.5 10.5h19" />
        <path d="M7 14.5h3" />
      </svg>
    ),
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    tag: 'Share',
    accentDark: 'dark:group-hover:text-emerald-300 dark:group-hover:border-emerald-400/50 dark:group-hover:shadow-[0_0_20px_rgba(16,185,129,0.22)]',
    accentLight: 'group-hover:text-emerald-600 group-hover:border-emerald-300 group-hover:shadow-[0_6px_18px_rgba(16,185,129,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 11.5a8 8 0 0 1-11.8 7l-4.2 1.2 1.2-4.1A8 8 0 1 1 20 11.5z" />
        <path d="M9.5 9.2c.2.9 1.2 2.4 2.5 3.3s2.3 1.1 2.8 1" />
      </svg>
    ),
  },
  {
    id: 'excel',
    name: 'Excel',
    tag: 'Statements',
    accentDark: 'dark:group-hover:text-emerald-300 dark:group-hover:border-emerald-400/50 dark:group-hover:shadow-[0_0_20px_rgba(16,185,129,0.22)]',
    accentLight: 'group-hover:text-emerald-700 group-hover:border-emerald-300 group-hover:shadow-[0_6px_18px_rgba(5,150,105,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2.5" />
        <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" />
      </svg>
    ),
  },
  {
    id: 'mongodb',
    name: 'Atlas Cloud',
    tag: 'Live Sync',
    accentDark: 'dark:group-hover:text-fuchsia-300 dark:group-hover:border-fuchsia-400/50 dark:group-hover:shadow-[0_0_20px_rgba(232,121,249,0.22)]',
    accentLight: 'group-hover:text-purple-600 group-hover:border-purple-300 group-hover:shadow-[0_6px_18px_rgba(168,85,247,0.18)]',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c3.2 3.2 5 6.8 5 10.2A5 5 0 0 1 7 13.2C7 9.8 8.8 6.2 12 3z" />
        <path d="M12 10v11" />
      </svg>
    ),
  },
];

interface LogoMarqueeProps {
  title?: string;
  durationSeconds?: number;
  className?: string;
}

export const LogoMarquee: React.FC<LogoMarqueeProps> = ({
  title = 'Built for everyday splits, shares & payment rails',
  durationSeconds = 34,
  className = '',
}) => {
  const trackItems = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section
      aria-label="Supported rails and tools"
      className={`neon-glass-card rounded-3xl px-4 py-3.5 sm:px-6 sm:py-4 overflow-hidden select-none print:hidden ${className}`}
    >
      <div className="flex items-center justify-between gap-3 mb-2.5 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,240,255,0.85)] shrink-0" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 truncate">
            {title}
          </p>
        </div>
        <span className="hidden sm:inline-flex text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-500/30 bg-white/70 dark:bg-purple-950/50 text-slate-500 dark:text-slate-400 shrink-0">
          Hover to pause
        </span>
      </div>

      <div className="logo-marquee-viewport logo-marquee-mask relative overflow-hidden">
        <div
          className="logo-marquee-track flex items-center gap-3 pr-3"
          style={{ '--marquee-duration': `${durationSeconds}s` } as React.CSSProperties}
        >
          {trackItems.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              aria-hidden={idx >= MARQUEE_ITEMS.length}
              className={`group shrink-0 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border border-purple-200/70 dark:border-purple-500/25 bg-white/80 dark:bg-[#160f28]/85 text-slate-600 dark:text-slate-300 transition-all duration-300 hover:-translate-y-0.5 cursor-default ${item.accentLight} ${item.accentDark}`}
            >
              <span className="w-7 h-7 rounded-xl flex items-center justify-center bg-purple-50 dark:bg-purple-950/80 border border-purple-200/60 dark:border-purple-500/25 transition-colors duration-300">
                {item.icon}
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-xs font-bold tracking-tight whitespace-nowrap text-slate-800 dark:text-slate-100">
                  {item.name}
                </span>
                <span className="text-[10px] font-medium text-slate-400 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                  {item.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
