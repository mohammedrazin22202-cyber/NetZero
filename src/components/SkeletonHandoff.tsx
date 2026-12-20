import React from 'react';
import { NavItemKey } from './Sidebar';

interface SkeletonHandoffProps {
  view: NavItemKey;
}

const Bar: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton-shimmer rounded-xl ${className}`} />
);

export const SkeletonHandoff: React.FC<SkeletonHandoffProps> = ({ view }) => {
  if (view === 'transactions') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading transactions"
        className="w-full max-w-4xl mx-auto py-4 space-y-5 animate-fadeIn"
      >
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-2">
            <Bar className="h-7 w-48" />
            <Bar className="h-3.5 w-64" />
          </div>
          <div className="flex items-center gap-2">
            <Bar className="h-9 w-28 rounded-xl" />
            <Bar className="h-9 w-32 rounded-xl" />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Bar className="h-9 flex-1 min-w-[200px] rounded-2xl" />
          <Bar className="h-9 w-24 rounded-xl" />
          <Bar className="h-9 w-28 rounded-xl" />
          <Bar className="h-9 w-28 rounded-xl" />
        </div>

        <div className="space-y-2.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="neon-glass-card rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <Bar className="w-10 h-10 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1 max-w-xs">
                  <Bar className="h-4 w-3/4" />
                  <Bar className="h-3 w-1/2" />
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Bar className="h-5 w-16" />
                <Bar className="w-7 h-7 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'analytics') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading analytics"
        className="w-full max-w-4xl mx-auto py-4 space-y-5 animate-fadeIn"
      >
        <Bar className="h-9 w-36 rounded-xl" />
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="space-y-2">
            <Bar className="h-5 w-52" />
            <Bar className="h-3.5 w-60" />
          </div>
          <div className="flex items-center gap-2">
            <Bar className="h-8 w-28 rounded-xl" />
            <Bar className="h-8 w-24 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="neon-glass-card rounded-2xl p-4 space-y-2.5">
              <Bar className="h-3.5 w-28" />
              <Bar className="h-7 w-24" />
              <Bar className="h-3 w-20" />
            </div>
          ))}
        </div>
        <div className="neon-glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <Bar className="h-5 w-44" />
            <div className="flex gap-2">
              <Bar className="h-7 w-20 rounded-full" />
              <Bar className="h-7 w-20 rounded-full" />
            </div>
          </div>
          <Bar className="h-60 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (view === 'friends') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading friends"
        className="w-full max-w-4xl mx-auto py-4 space-y-6 animate-fadeIn"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <Bar className="h-7 w-56" />
            <Bar className="h-3.5 w-72" />
          </div>
          <div className="flex items-center gap-2">
            <Bar className="h-9 w-28 rounded-xl" />
            <Bar className="h-9 w-32 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1].map((idx) => (
            <div key={idx} className="neon-glass-card rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bar className="w-12 h-12 rounded-2xl" />
                  <div className="space-y-2">
                    <Bar className="h-4 w-28" />
                    <Bar className="h-3 w-36" />
                  </div>
                </div>
                <Bar className="h-6 w-24 rounded-full" />
              </div>
              <Bar className="h-16 w-full rounded-2xl" />
              <div className="flex items-center gap-2">
                <Bar className="h-9 flex-1 rounded-xl" />
                <Bar className="h-9 flex-1 rounded-xl" />
                <Bar className="h-9 flex-1 rounded-xl" />
                <Bar className="h-9 w-9 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'settlements') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading settlements"
        className="w-full max-w-4xl mx-auto py-4 space-y-6 animate-fadeIn"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <Bar className="h-7 w-48" />
            <Bar className="h-3.5 w-72" />
          </div>
          <div className="flex items-center gap-2">
            <Bar className="h-9 w-28 rounded-xl" />
            <Bar className="h-9 w-28 rounded-xl" />
          </div>
        </div>
        <div className="neon-glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-2">
              <Bar className="h-3.5 w-40" />
              <Bar className="h-9 w-36" />
            </div>
            <div className="flex items-center gap-3">
              <Bar className="h-10 w-32 rounded-2xl" />
              <Bar className="h-10 w-36 rounded-2xl" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-purple-500/15">
            <Bar className="h-12 rounded-xl" />
            <Bar className="h-12 rounded-xl" />
            <Bar className="h-12 rounded-xl" />
          </div>
        </div>
        <div className="space-y-2.5">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="neon-glass-card rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bar className="w-10 h-10 rounded-full" />
                <div className="space-y-2">
                  <Bar className="h-4 w-36" />
                  <Bar className="h-3 w-48" />
                </div>
              </div>
              <Bar className="h-5 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === 'categories') {
    return (
      <div
        aria-busy="true"
        aria-label="Loading categories"
        className="w-full max-w-4xl mx-auto py-4 space-y-6 animate-fadeIn"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-2">
            <Bar className="h-7 w-52" />
            <Bar className="h-3.5 w-64" />
          </div>
          <div className="flex items-center gap-2">
            <Bar className="h-9 w-28 rounded-xl" />
            <Bar className="h-9 w-32 rounded-xl" />
          </div>
        </div>
        <div className="neon-glass-card rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 flex justify-center">
            <Bar className="w-44 h-44 rounded-full" />
          </div>
          <div className="md:col-span-7 grid grid-cols-2 gap-2.5">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <Bar key={idx} className="h-12 rounded-2xl" />
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {[0, 1, 2].map((idx) => (
            <Bar key={idx} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // Default: Dashboard skeleton
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
      className="w-full flex flex-col gap-3 pb-8 animate-fadeIn"
    >
      {/* Greeting row */}
      <div className="flex items-center justify-between gap-4 my-2">
        <div className="space-y-2">
          <Bar className="h-7 w-60" />
          <Bar className="h-3.5 w-44" />
        </div>
        <Bar className="h-8 w-32 rounded-xl" />
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start max-w-[1360px]">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch md:h-[195px]">
            <div className="md:col-span-7 neon-hero-card p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <Bar className="h-4 w-28" />
                <Bar className="h-10 w-44" />
              </div>
              <div className="flex items-center gap-2">
                <Bar className="h-7 w-28 rounded-full" />
                <Bar className="h-7 w-16 rounded-full" />
              </div>
            </div>
            <div className="md:col-span-5 grid grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="neon-glass-card rounded-2xl p-3 flex items-center gap-2.5">
                  <Bar className="w-8 h-8 rounded-xl shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <Bar className="h-2.5 w-14" />
                    <Bar className="h-4 w-16" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions 6-card skeleton */}
          <div className="my-3 space-y-2.5">
            <Bar className="h-4 w-28" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="neon-glass-card rounded-2xl py-3 px-2 flex flex-col items-center gap-2">
                  <Bar className="w-6 h-6 rounded-full" />
                  <Bar className="h-3 w-16" />
                </div>
              ))}
            </div>
          </div>

          {/* Recent transactions skeleton */}
          <div className="neon-glass-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Bar className="h-5 w-40" />
              <Bar className="h-4 w-16" />
            </div>
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <Bar className="w-10 h-10 rounded-2xl" />
                  <div className="space-y-1.5">
                    <Bar className="h-3.5 w-36" />
                    <Bar className="h-3 w-28" />
                  </div>
                </div>
                <Bar className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>

        {/* Right column skeletons */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="neon-glass-card rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Bar className="h-5 w-36" />
              <Bar className="h-6 w-24 rounded-full" />
            </div>
            <div className="flex justify-center py-2">
              <Bar className="w-32 h-32 rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Bar className="h-3 w-full" />
              <Bar className="h-3 w-full" />
            </div>
          </div>

          <div className="neon-glass-card rounded-3xl p-5 space-y-3">
            <Bar className="h-5 w-28" />
            <Bar className="h-8 w-36" />
            <Bar className="h-3 w-44" />
          </div>

          <div className="neon-glass-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Bar className="h-5 w-24" />
              <Bar className="h-4 w-16" />
            </div>
            <Bar className="h-16 w-full rounded-2xl" />
            <Bar className="h-10 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
