import React, { useRef, useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  Moon,
  Lock,
  KeyRound,
  Menu,
  X,
  RefreshCw,
  User,
  ArrowLeftRight,
  Database,
  Keyboard,
} from 'lucide-react';
import { UserProfile } from '../types';
import { useThemeSquash } from '../hooks/useThemeSquash';
import { triggerHaptic } from '../utils/haptics';
import { MagneticButton } from './MagneticButton';
import { ActionProgressButton } from './ActionProgressButton';
import { OriginMenu } from './OriginMenu';

interface TopBarProps {
  currentUser: UserProfile;
  activePartner?: UserProfile;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenNotifications?: () => void;
  onToggleTheme?: () => void;
  onTogglePerspective?: () => void;
  onOpenProfile?: () => void;
  onLockApp?: () => void;
  onChangePin?: () => void;
  onOpenBackupSettings?: () => void;
  onOpenShortcuts?: () => void;
  onOpenMobileMenu?: () => void;
  notificationAnchorRef?: React.RefObject<HTMLDivElement>;
  notificationsPopover?: React.ReactNode;
  theme?: 'dark' | 'light';
  hasUnreadNotifications?: boolean;
  dbStatus?: 'connected' | 'disconnected' | 'checking';
  onSyncNow?: () => Promise<void>;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentUser,
  activePartner,
  searchQuery,
  onSearchChange,
  onOpenNotifications,
  onToggleTheme,
  onTogglePerspective,
  onOpenProfile,
  onLockApp,
  onChangePin,
  onOpenBackupSettings,
  onOpenShortcuts,
  onOpenMobileMenu,
  notificationAnchorRef,
  notificationsPopover,
  theme = 'dark',
  hasUnreadNotifications = true,
  dbStatus = 'checking',
  onSyncNow,
}) => {
  const { squashCount, buttonSquashClass, iconSquashClass } = useThemeSquash(theme);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileAnchorRef = useRef<HTMLDivElement>(null);

  const partnerFirstName = activePartner?.name?.split(' ')[0] || 'Friend';

  const runMenuAction = (action?: () => void) => {
    triggerHaptic('light');
    setIsProfileMenuOpen(false);
    action?.();
  };

  return (
    <header className="w-full flex items-center justify-between gap-2.5 sm:gap-4 py-2 select-none print:hidden relative z-30">
      <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-[460px]">
        {onOpenMobileMenu && (
          <MagneticButton
            type="button"
            onClick={onOpenMobileMenu}
            magneticStrength={0.32}
            magneticMaxOffset={6}
            aria-label="Open navigation menu"
            className="lg:hidden w-10 h-10 shrink-0 rounded-full bg-white dark:bg-[#150d27]/90 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-[#38bdf8] dark:hover:border-purple-400/60 shadow-sm transition-all active:scale-95"
          >
            <Menu className="w-4 h-4 stroke-[2.2]" />
          </MagneticButton>
        )}

        {/* Search Input Container */}
        <div className="relative flex-1 min-w-0">
          <div className="relative flex items-center w-full">
            <div className="absolute left-3.5 sm:left-4 text-slate-400 pointer-events-none flex items-center">
              <Search className="w-4 h-4 stroke-[2]" />
            </div>

            <input
              id="topbar-global-search"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search expenses, notes, categories..."
              className="w-full h-10 pl-10 sm:pl-11 pr-9 sm:pr-20 rounded-full bg-white/95 dark:bg-[#130b22]/90 border border-purple-200 dark:border-purple-500/30 text-slate-900 dark:text-white text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#38bdf8] dark:focus:border-purple-400 focus:ring-1 focus:ring-[#38bdf8]/50 dark:focus:ring-purple-400/50 shadow-[0_2px_10px_rgba(56,189,248,0.08)] dark:shadow-[0_0_15px_rgba(168,85,247,0.12)] transition-all"
            />

            <div className="absolute right-3 flex items-center gap-1">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block pointer-events-none px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-white/10 rounded-md">
                  Ctrl + K
                </kbd>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Icons: Notifications, Theme Toggle, Profile */}
      <div className="flex items-center gap-2.5">
        {/* MongoDB Cloud Status & Manual Sync Button */}
        {dbStatus === 'connected' && (
          <ActionProgressButton
            type="button"
            onClick={onSyncNow}
            loadingLabel="Syncing..."
            successLabel="Synced!"
            errorLabel="Sync Error"
            minLoadingMs={450}
            magneticStrength={0.22}
            magneticMaxOffset={5}
            progressFillClassName="bg-emerald-500/20"
            progressBarClassName="bg-emerald-500"
            title="MongoDB Atlas Cluster0 Connected — Click to sync now"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)] transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Atlas Synced</span>
            <RefreshCw className="w-3 h-3 opacity-70" />
          </ActionProgressButton>
        )}
        {dbStatus === 'disconnected' && (
          <ActionProgressButton
            type="button"
            onClick={onSyncNow}
            loadingLabel="Reconnecting..."
            successLabel="Connected!"
            errorLabel="Offline"
            minLoadingMs={450}
            magneticStrength={0.22}
            magneticMaxOffset={5}
            progressFillClassName="bg-amber-500/20"
            progressBarClassName="bg-amber-500"
            title="Offline Mode: Changes saved to local cache — Click to retry Atlas sync"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-semibold text-amber-600 dark:text-amber-400 transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>Local Cache</span>
            <RefreshCw className="w-3 h-3 opacity-70" />
          </ActionProgressButton>
        )}

        {/* User Lock & Change PIN Button */}
        <div className="flex items-center gap-1">
          {onLockApp && (
            <MagneticButton
              type="button"
              onClick={onLockApp}
              magneticStrength={0.26}
              magneticMaxOffset={6}
              title={`Logged in as ${currentUser.name}. Click to Lock / Switch User.`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#150d27]/90 border border-purple-200 dark:border-purple-500/30 text-xs font-semibold text-slate-700 dark:text-purple-200 hover:border-[#38bdf8] dark:hover:border-purple-400 transition-all active:scale-95 shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 text-[#0284c7] dark:text-cyan-400" />
              <span className="font-semibold text-xs truncate max-w-[100px]">{currentUser.name}</span>
            </MagneticButton>
          )}

          {onChangePin && (
            <MagneticButton
              type="button"
              onClick={onChangePin}
              magneticStrength={0.34}
              magneticMaxOffset={5}
              title="Change your 4-digit PIN / User ID"
              className="p-2 rounded-full text-slate-400 hover:text-cyan-400 hover:bg-purple-100/50 dark:hover:bg-white/5 transition-all"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </MagneticButton>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notificationAnchorRef}>
          <MagneticButton
            type="button"
            onClick={onOpenNotifications}
            magneticStrength={0.32}
            magneticMaxOffset={6}
            title="Notifications"
            className="relative w-10 h-10 rounded-full bg-white dark:bg-[#150d27]/90 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:border-[#38bdf8] dark:hover:border-purple-400/60 shadow-[0_2px_10px_rgba(56,189,248,0.1)] dark:shadow-[0_0_12px_rgba(168,85,247,0.18)] transition-all active:scale-95"
          >
            <Bell className="w-4 h-4 stroke-[2]" />
            {/* Notification Dot */}
            {hasUnreadNotifications && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#38bdf8] dark:bg-[#00f0ff] shadow-[0_0_8px_#38bdf8] dark:shadow-[0_0_8px_#00f0ff]" />
            )}
          </MagneticButton>
          {notificationsPopover}
        </div>

        {/* Theme Toggle: Sun in Dark mode, Moon in Light mode */}
        <MagneticButton
          type="button"
          onClick={onToggleTheme}
          magneticStrength={0.32}
          magneticMaxOffset={6}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-[background-color,border-color,box-shadow,color,transform] duration-200 theme-toggle-squash-press ${buttonSquashClass} ${
            theme === 'dark'
              ? 'bg-[#150d27]/90 border border-purple-500/30 text-amber-400 hover:text-amber-300 hover:border-amber-400/60 shadow-[0_0_15px_rgba(251,191,36,0.3)]'
              : 'bg-[#fff4ed] border border-[#fed7aa] text-[#f97316] hover:text-[#ea580c] hover:border-[#fb923c] shadow-[0_0_15px_rgba(251,146,60,0.35)]'
          }`}
        >
          <span
            key={squashCount}
            className={`inline-flex items-center justify-center ${iconSquashClass}`}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-amber-400">
                <circle cx="12" cy="12" r="4.5" fill="#fbbf24" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
              </svg>
            ) : (
              <Moon className="w-5 h-5 text-[#f97316] stroke-[2] fill-[#fed7aa]/50" />
            )}
          </span>
        </MagneticButton>

        {/* Profile Avatar Origin-Aware Dropdown */}
        <div className="relative" ref={profileAnchorRef}>
          <MagneticButton
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setIsProfileMenuOpen((prev) => !prev);
            }}
            aria-haspopup="menu"
            aria-expanded={isProfileMenuOpen}
            magneticStrength={0.3}
            magneticMaxOffset={6}
            title="Account & Quick Menu"
            className={`flex items-center gap-1.5 pl-1 pr-1.5 py-1 rounded-full border transition-all group ${
              isProfileMenuOpen
                ? 'bg-purple-100/80 dark:bg-white/10 border-[#38bdf8] dark:border-cyan-400/60 shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                : 'border-transparent hover:bg-purple-100/50 dark:hover:bg-white/5'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#8b5cf6] via-[#c084fc] to-[#fb923c] dark:from-purple-700 dark:via-purple-600 dark:to-fuchsia-600 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_15px_rgba(192,132,252,0.45)] dark:shadow-[0_0_15px_rgba(168,85,247,0.5)]">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'M'}
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-transform duration-200 ${
                isProfileMenuOpen ? 'rotate-180 text-[#0284c7] dark:text-cyan-400' : ''
              }`}
            />
          </MagneticButton>

          <OriginMenu
            isOpen={isProfileMenuOpen}
            onClose={() => setIsProfileMenuOpen(false)}
            anchorRef={profileAnchorRef}
            preferredPlacement="bottom-end"
            role="menu"
            ariaLabel="Account Menu"
            className="w-64 rounded-2xl bg-white/98 dark:bg-[#140b27]/95 backdrop-blur-2xl border border-purple-200/90 dark:border-purple-500/40 p-2 shadow-[0_14px_40px_rgba(192,132,252,0.22),0_4px_16px_rgba(56,189,248,0.12)] dark:shadow-[0_16px_42px_rgba(0,0,0,0.85),0_0_24px_rgba(168,85,247,0.28)] select-none text-slate-900 dark:text-white"
          >
            {/* Active User Header */}
            <div className="px-2.5 py-2 mb-1.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-500/20 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#8b5cf6] via-[#c084fc] to-[#fb923c] dark:from-purple-700 dark:via-purple-600 dark:to-fuchsia-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'M'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold truncate">{currentUser.name}</p>
                  {currentUser.pin && (
                    <span className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-white/10 text-[9px] font-mono font-bold text-purple-700 dark:text-cyan-300 border border-purple-200/80 dark:border-purple-500/30">
                      #{currentUser.pin}
                    </span>
                  )}
                </div>
                {activePartner && (
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    Ledger with {activePartner.name}
                  </p>
                )}
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex flex-col gap-0.5">
              {onTogglePerspective && activePartner && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runMenuAction(onTogglePerspective)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#e0f2fe]/70 dark:hover:bg-purple-900/40 hover:text-[#0284c7] dark:hover:text-cyan-300 transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#0284c7] dark:text-cyan-400 shrink-0" />
                    <span className="truncate">Switch to {partnerFirstName}</span>
                  </span>
                  <kbd className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    P
                  </kbd>
                </button>
              )}

              {onOpenProfile && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runMenuAction(onOpenProfile)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-white/5 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Profiles &amp; Payment IDs</span>
                </button>
              )}

              {onChangePin && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runMenuAction(onChangePin)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-white/5 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                  <span>PIN &amp; UPI QR Code</span>
                </button>
              )}

              {onOpenBackupSettings && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runMenuAction(onOpenBackupSettings)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-white/5 transition-colors"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Backup &amp; Export</span>
                </button>
              )}

              {onOpenShortcuts && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runMenuAction(onOpenShortcuts)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-white/5 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Keyboard className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400 shrink-0" />
                    <span>Keyboard Shortcuts</span>
                  </span>
                  <kbd className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    ?
                  </kbd>
                </button>
              )}

              {onLockApp && (
                <>
                  <div className="my-1 h-px bg-purple-100 dark:bg-purple-500/20" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runMenuAction(onLockApp)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Lock Session</span>
                  </button>
                </>
              )}
            </div>
          </OriginMenu>
        </div>
      </div>
    </header>
  );
};
