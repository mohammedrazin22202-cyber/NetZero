import { useState, useEffect, useMemo, useRef } from 'react';
import { AppState, SplitType, Transaction, UserProfile, Category, RecurringExpense, KeyboardShortcuts, DEFAULT_KEYBOARD_SHORTCUTS } from './types';
import { loadAppState, saveAppState, getFreshSampleTransactions } from './utils/storage';
import {
  fetchCloudState,
  syncStateToCloud,
  pushStateToCloudNow,
  checkDatabaseHealth,
  saveTransactionInCloud,
  updateTransactionApprovalInCloud,
  requestTransactionDeletionInCloud,
  approveTransactionDeletionInCloud,
  rejectTransactionDeletionInCloud,
  isCloudSyncBusy,
  getSyncGeneration,
  bumpSyncGeneration,
} from './utils/api';
import { getLocalDateString, calculateBalance, resolveActiveUsers } from './utils/formatters';
import { CATEGORIES } from './utils/categories';
import { triggerConfetti } from './utils/confetti';
import { triggerHaptic } from './utils/haptics';
import { matchesKey } from './utils/shortcuts';

// Visual Components matching the exact screenshot design
import { AmbientNeonBackground } from './components/AmbientNeonBackground';
import { Sidebar, NavItemKey } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { GreetingRow } from './components/GreetingRow';
import { NetBalanceHero } from './components/NetBalanceHero';
import { StatCardsGrid } from './components/StatCardsGrid';
import { QuickActionsRow } from './components/QuickActionsRow';
import { RecentTransactionsCard } from './components/RecentTransactionsCard';
import { SpendingOverviewCard } from './components/SpendingOverviewCard';
import { ThisMonthCard } from './components/ThisMonthCard';
import { FriendsCard } from './components/FriendsCard';
import { LogoMarquee } from './components/LogoMarquee';
import { DashboardFloatingCards } from './components/FloatingUICards';

// Modals & Interactive Views
import { AddTransactionModal } from './components/AddTransactionModal';
import { SettleModal } from './components/SettleModal';
import { ShareModal } from './components/ShareModal';
import { SettingsModal } from './components/SettingsModal';
import { RecurringExpensesModal } from './components/RecurringExpensesModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ProModal } from './components/ProModal';
import { NotificationPopover } from './components/NotificationPopover';
import { AddFriendModal } from './components/AddFriendModal';
import { BalanceInfoModal } from './components/BalanceInfoModal';
import { TransactionList } from './components/TransactionList';
import { AnalyticsView } from './components/AnalyticsView';
import { FriendsView } from './components/FriendsView';
import { SettlementsView } from './components/SettlementsView';
import { CategoriesView } from './components/CategoriesView';
import { PinLoginScreen } from './components/PinLoginScreen';
import { ApprovalRequestsBanner } from './components/ApprovalRequestsBanner';
import { SkeletonHandoff } from './components/SkeletonHandoff';
import { TapPillGuide } from './components/TapPillGuide';
import { MagneticButton } from './components/MagneticButton';

export function App() {
  const [state, setState] = useState<AppState>(loadAppState);
  // Always locked on initial load / refresh
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [sessionTerminatedReason, setSessionTerminatedReason] = useState<string | null>(null);
  const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000; // 3 minutes of inactivity
  const lastActivityRef = useRef<number>(Date.now());
  const [activeNav, setActiveNav] = useState<NavItemKey>('dashboard');
  const [isHandoffActive, setIsHandoffActive] = useState(false);
  const handoffTimerRef = useRef<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [initialSplit, setInitialSplit] = useState<SplitType>('equal_split');
  const [addInitialMode, setAddInitialMode] = useState<'simple' | 'itemized'>('simple');
  const [addInitialCategory, setAddInitialCategory] = useState<Category | undefined>(undefined);
  const [addInitialTxType, setAddInitialTxType] = useState<'expense' | 'loan'>('expense');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<'profiles' | 'security' | 'currency' | 'data'>('profiles');
  const [isRecurringOpen, setIsRecurringOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isBalanceInfoOpen, setIsBalanceInfoOpen] = useState(false);
  const [isProOpen, setIsProOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<Category | 'all'>('all');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('All Time');
  const notificationAnchorRef = useRef<HTMLDivElement>(null);
  const [acknowledgedNotifications, setAcknowledgedNotifications] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('netzero_acknowledged_notifications');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const handleAcknowledgeNotification = (id: string) => {
    triggerHaptic('light');
    setAcknowledgedNotifications((prev) => {
      const updated = Array.from(new Set([...prev, id]));
      try {
        localStorage.setItem('netzero_acknowledged_notifications', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleAcknowledgeAllNotifications = (ids: string[]) => {
    triggerHaptic('success');
    setAcknowledgedNotifications((prev) => {
      const updated = Array.from(new Set([...prev, ...ids]));
      try {
        localStorage.setItem('netzero_acknowledged_notifications', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const isCloudLoadedRef = useRef(false);
  const lastCloudSnapshotRef = useRef<string>('');

  const getCloudSnapshotKey = (s: AppState): string =>
    JSON.stringify({
      friendTransactions: s.friendTransactions,
      friends: s.friends,
      monthlyBudgets: s.monthlyBudgets,
      recurringExpenses: s.recurringExpenses,
      currency: s.currency,
      currentUser: s.currentUser,
      shortcuts: s.shortcuts,
    });

  // Sync state to local storage and MongoDB Atlas on change (only after initial cloud pull)
  useEffect(() => {
    saveAppState(state);
    if (!isCloudLoadedRef.current) return;

    const currentSnapshot = getCloudSnapshotKey(state);
    if (currentSnapshot === lastCloudSnapshotRef.current) {
      return;
    }

    lastCloudSnapshotRef.current = currentSnapshot;
    syncStateToCloud(state);
  }, [state]);

  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  const applyPulledCloudState = (prev: AppState, cloudState: AppState): AppState => {
    const hasExistingFriend = cloudState.friends?.some((f) => f.id === prev.selectedFriendId);
    const activeFriendId = hasExistingFriend
      ? prev.selectedFriendId
      : (cloudState.selectedFriendId || cloudState.friends?.[0]?.id || prev.user2.id);

    const updatedActiveTxs =
      cloudState.friendTransactions?.[activeFriendId] ||
      cloudState.transactions ||
      prev.transactions;

    const updatedFriends =
      cloudState.friends && cloudState.friends.length > 0 ? cloudState.friends : prev.friends;
    const updatedFriendTxs = cloudState.friendTransactions || prev.friendTransactions;
    const updatedBudgets = cloudState.monthlyBudgets || prev.monthlyBudgets;
    const updatedRecurring = cloudState.recurringExpenses || prev.recurringExpenses;
    const updatedCurrency = cloudState.currency || prev.currency;

    if (
      JSON.stringify(prev.transactions) === JSON.stringify(updatedActiveTxs) &&
      JSON.stringify(prev.friendTransactions) === JSON.stringify(updatedFriendTxs) &&
      JSON.stringify(prev.friends) === JSON.stringify(updatedFriends) &&
      JSON.stringify(prev.monthlyBudgets) === JSON.stringify(updatedBudgets) &&
      JSON.stringify(prev.recurringExpenses) === JSON.stringify(updatedRecurring) &&
      JSON.stringify(prev.currency) === JSON.stringify(updatedCurrency)
    ) {
      return prev;
    }

    const resolvedActiveFriend =
      updatedFriends.find((f) => f.id === activeFriendId) || prev.user2;
    const nextState: AppState = {
      ...prev,
      transactions: updatedActiveTxs,
      friendTransactions: updatedFriendTxs,
      friends: updatedFriends,
      monthlyBudgets: updatedBudgets,
      recurringExpenses: updatedRecurring,
      currency: updatedCurrency,
      activeUserId: prev.activeUserId,
      currentUser: prev.currentUser,
      user1: prev.currentUser,
      user2: resolvedActiveFriend,
      selectedFriendId: activeFriendId,
      theme: prev.theme,
    };

    lastCloudSnapshotRef.current = getCloudSnapshotKey(nextState);
    return nextState;
  };

  // Check MongoDB health, load initial cloud state, and poll for real-time multi-device sync
  useEffect(() => {
    let isMounted = true;

    const pullFromCluster = async () => {
      // Never pull stale state while local changes are debouncing or saving to the cluster
      if (isCloudSyncBusy()) return;
      const startGen = getSyncGeneration();

      try {
        const cloudState = await fetchCloudState();
        if (!isMounted || !cloudState) return;
        // Discard response if a local edit or cloud write started while GET was in-flight
        if (isCloudSyncBusy() || getSyncGeneration() !== startGen) return;

        setState((prev) => applyPulledCloudState(prev, cloudState));
      } catch (err) {
        console.warn('Cluster sync check failed:', err);
      }
    };

    checkDatabaseHealth().then((res) => {
      if (isMounted) setDbStatus(res.connected ? 'connected' : 'disconnected');
    });

    const initialStartGen = getSyncGeneration();
    fetchCloudState().then((cloudState) => {
      if (isMounted) {
        if (cloudState && !isCloudSyncBusy() && getSyncGeneration() === initialStartGen) {
          setState((prev) => {
            const hasExistingFriend = cloudState.friends?.some((f) => f.id === prev.selectedFriendId);
            const activeFriendId = hasExistingFriend
              ? prev.selectedFriendId
              : (cloudState.selectedFriendId || cloudState.friends?.[0]?.id || prev.user2.id);

            const resolvedFriends =
              cloudState.friends && cloudState.friends.length > 0 ? cloudState.friends : prev.friends;
            const resolvedCurrentUser =
              prev.currentUser?.name && prev.currentUser.name !== 'MegaTron'
                ? prev.currentUser
                : (cloudState.currentUser || prev.currentUser);
            const resolvedActiveFriend =
              resolvedFriends.find((f) => f.id === activeFriendId) || cloudState.user2 || prev.user2;

            const nextState: AppState = {
              ...cloudState,
              activeUserId: prev.activeUserId || cloudState.activeUserId || 'user_1',
              currentUser: resolvedCurrentUser,
              user1: resolvedCurrentUser,
              user2: resolvedActiveFriend,
              selectedFriendId: activeFriendId,
              theme: prev.theme || cloudState.theme || 'dark',
              transactions:
                cloudState.friendTransactions?.[activeFriendId] ||
                cloudState.transactions ||
                prev.transactions,
            };

            lastCloudSnapshotRef.current = getCloudSnapshotKey(nextState);
            return nextState;
          });
        }
        isCloudLoadedRef.current = true;
      }
    });

    // Fast 3-second polling ensures approvals on another device update automatically
    const timer = setInterval(() => {
      checkDatabaseHealth().then((res) => {
        if (isMounted) setDbStatus(res.connected ? 'connected' : 'disconnected');
      });
      pullFromCluster();
    }, 3000);

    const handleFocus = () => pullFromCluster();
    window.addEventListener('focus', handleFocus);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        pullFromCluster();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Sync theme to root class
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [state.theme]);

  // Active user / friend resolution based on activeUserId & PIN authentication
  const { activeUser, friend: activePartner } = resolveActiveUsers(state);

  // Guarantee that refreshing or reloading always locks the app
  useEffect(() => {
    sessionStorage.removeItem('netzero_authenticated');
    sessionStorage.removeItem('netzero_session_id');
    sessionStorage.removeItem('netzero_session_user_id');

    const handleBeforeUnload = () => {
      sessionStorage.removeItem('netzero_authenticated');
      sessionStorage.removeItem('netzero_session_id');
      sessionStorage.removeItem('netzero_session_user_id');
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // PIN Login & Session Lock handlers
  const handleLoginSuccess = (user: UserProfile) => {
    const newSessionId = 'sess_' + user.id + '_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
    sessionStorage.setItem('netzero_session_id', newSessionId);
    sessionStorage.setItem('netzero_session_user_id', user.id);
    localStorage.setItem('netzero_active_session_' + user.id, newSessionId);

    // Broadcast login to terminate any previous sessions of this user on other tabs/devices
    try {
      const channel = new BroadcastChannel('netzero_session_sync');
      channel.postMessage({
        type: 'USER_LOGIN',
        userId: user.id,
        sessionId: newSessionId,
        timestamp: Date.now(),
      });
      channel.close();
    } catch {
      // BroadcastChannel unavailable
    }

    setSessionTerminatedReason(null);
    lastActivityRef.current = Date.now();
    setIsAuthenticated(true);
    triggerSkeletonHandoff(300);
    triggerHaptic('success');
    setState((prev) => {
      const isMainUser = user.id === prev.currentUser.id;
      if (isMainUser) {
        return {
          ...prev,
          activeUserId: prev.currentUser.id,
        };
      } else {
        // Friend logging in with their 4-digit ID
        return {
          ...prev,
          selectedFriendId: user.id,
          user2: user,
          transactions: prev.friendTransactions[user.id] || [],
          activeUserId: user.id,
        };
      }
    });
  };

  const closeAllModals = () => {
    setIsAddOpen(false);
    setEditingTransaction(null);
    setIsSettleOpen(false);
    setIsShareOpen(false);
    setIsSettingsOpen(false);
    setIsShortcutsOpen(false);
    setIsProOpen(false);
    setIsAddFriendOpen(false);
    setIsRecurringOpen(false);
    setIsBalanceInfoOpen(false);
    setIsNotificationsOpen(false);
    setIsMobileSidebarOpen(false);
  };

  const handleLockApp = () => {
    sessionStorage.removeItem('netzero_session_id');
    sessionStorage.removeItem('netzero_session_user_id');
    closeAllModals();
    setSessionTerminatedReason(null);
    setIsAuthenticated(false);
    triggerHaptic('medium');
  };

  // Single-device session concurrency listener (auto-logout if second device/tab logs in)
  useEffect(() => {
    if (!isAuthenticated) return;

    const myUserId = sessionStorage.getItem('netzero_session_user_id') || activeUser.id;
    const mySessionId = sessionStorage.getItem('netzero_session_id');

    // If session ID is missing but authenticated, assign one now
    if (!mySessionId) {
      const newSess = 'sess_' + myUserId + '_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
      sessionStorage.setItem('netzero_session_id', newSess);
      sessionStorage.setItem('netzero_session_user_id', myUserId);
      localStorage.setItem('netzero_active_session_' + myUserId, newSess);
      return;
    }

    const triggerDeviceLogout = () => {
      triggerHaptic('warning');
      sessionStorage.removeItem('netzero_session_id');
      sessionStorage.removeItem('netzero_session_user_id');
      closeAllModals();
      setIsAuthenticated(false);
      setSessionTerminatedReason(
        'You were automatically logged out because your account was logged into on another device or window.'
      );
    };

    // 1. Storage event listener (across browser tabs/windows)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'netzero_active_session_' + myUserId) {
        if (e.newValue && e.newValue !== mySessionId) {
          triggerDeviceLogout();
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // 2. BroadcastChannel for instant real-time logout across windows
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('netzero_session_sync');
      channel.onmessage = (event) => {
        if (event.data?.type === 'USER_LOGIN' && event.data?.userId === myUserId) {
          if (event.data?.sessionId !== mySessionId) {
            triggerDeviceLogout();
          }
        }
      };
    } catch {
      // BroadcastChannel unavailable
    }

    // 3. Fallback interval check (every 1.5 seconds)
    const interval = setInterval(() => {
      const activeSession = localStorage.getItem('netzero_active_session_' + myUserId);
      if (activeSession && activeSession !== mySessionId) {
        triggerDeviceLogout();
      }
    }, 1500);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      if (channel) channel.close();
      clearInterval(interval);
    };
  }, [isAuthenticated, activeUser.id]);

  // 3-Minute Inactivity Auto-Lock
  useEffect(() => {
    if (!isAuthenticated) return;

    // Reset timestamp when authenticated
    lastActivityRef.current = Date.now();

    const updateActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const checkInactivity = () => {
      const elapsed = Date.now() - lastActivityRef.current;
      if (elapsed >= INACTIVITY_TIMEOUT_MS) {
        triggerHaptic('warning');
        sessionStorage.removeItem('netzero_session_id');
        sessionStorage.removeItem('netzero_session_user_id');
        closeAllModals();
        setIsAuthenticated(false);
        setSessionTerminatedReason(
          'Your session was automatically locked after 3 minutes of inactivity to protect your account.'
        );
      }
    };

    // User interaction events
    const interactionEvents: (keyof WindowEventMap)[] = [
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
      'wheel',
      'pointerdown',
    ];

    // Throttle mousemove to avoid continuous event firing overhead
    let lastMouseMove = 0;
    const handleMouseMove = () => {
      const now = Date.now();
      if (now - lastMouseMove > 2000) {
        lastMouseMove = now;
        updateActivity();
      }
    };

    interactionEvents.forEach((evt) => {
      window.addEventListener(evt, updateActivity, { passive: true });
    });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Handle tab visibility change / focus (immediate check when returning after tab switch or sleep)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkInactivity();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', checkInactivity);

    // Periodic check every 1.5 seconds
    const intervalId = setInterval(checkInactivity, 1500);

    return () => {
      interactionEvents.forEach((evt) => {
        window.removeEventListener(evt, updateActivity);
      });
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', checkInactivity);
      clearInterval(intervalId);
    };
  }, [isAuthenticated]);

  // Transaction Approval & 72-Hour Hold handlers
  const applyTxUpdate = (
    transform: (txs: Transaction[]) => Transaction[],
    skipFullSync: boolean
  ) => {
    bumpSyncGeneration();
    setState((prev) => {
      const activeFriendId = prev.selectedFriendId || prev.user2.id;
      const updatedTxs = transform(prev.transactions);
      const nextState: AppState = {
        ...prev,
        transactions: updatedTxs,
        friendTransactions: {
          ...prev.friendTransactions,
          [activeFriendId]: updatedTxs,
        },
      };
      if (skipFullSync) {
        lastCloudSnapshotRef.current = getCloudSnapshotKey(nextState);
      }
      return nextState;
    });
  };

  const handleAcceptTransaction = (txId: string) => {
    triggerConfetti();
    triggerHaptic('success');
    const useTargeted = !isCloudSyncBusy();
    applyTxUpdate(
      (txs) => txs.map((t) => (t.id === txId ? { ...t, approvalStatus: 'approved' as const } : t)),
      useTargeted
    );

    // Instantly persist approval status to MongoDB Atlas Cluster
    updateTransactionApprovalInCloud(txId, { approvalStatus: 'approved' });
  };

  const handleDenyTransaction = (txId: string) => {
    triggerHaptic('error');
    const now = Date.now();
    const lockedUntil = now + 72 * 60 * 60 * 1000;
    const useTargeted = !isCloudSyncBusy();
    applyTxUpdate(
      (txs) =>
        txs.map((t) =>
          t.id === txId
            ? {
                ...t,
                approvalStatus: 'on_hold' as const,
                deniedAt: now,
                lockedUntil,
                reviewVotes: {},
              }
            : t
        ),
      useTargeted
    );

    // Instantly persist hold status to MongoDB Atlas Cluster
    updateTransactionApprovalInCloud(txId, {
      approvalStatus: 'on_hold',
      deniedAt: now,
      lockedUntil,
      reviewVotes: {},
    });
  };

  const handleFastForwardHold = (txId: string) => {
    triggerHaptic('medium');
    const lockedUntil = Date.now() - 1000;
    const useTargeted = !isCloudSyncBusy();
    applyTxUpdate(
      (txs) =>
        txs.map((t) =>
          t.id === txId
            ? {
                ...t,
                approvalStatus: 'disputed_review' as const,
                lockedUntil,
              }
            : t
        ),
      useTargeted
    );

    // Instantly persist disputed review to MongoDB Atlas Cluster
    updateTransactionApprovalInCloud(txId, {
      approvalStatus: 'disputed_review',
      lockedUntil,
    });
  };

  const handleVoteReview = (txId: string, isTrue: boolean) => {
    triggerHaptic(isTrue ? 'success' : 'error');
    let finalStatus: any = undefined;
    let finalVotes: Record<string, boolean> = {};
    const useTargeted = !isCloudSyncBusy();

    applyTxUpdate(
      (txs) =>
        txs.map((t) => {
          if (t.id !== txId) return t;

          const currentVotes = { ...(t.reviewVotes || {}) };
          currentVotes[activeUser.id] = isTrue;

          // Check if both parties have voted
          const userVote = currentVotes[activeUser.id];
          const partnerVote = currentVotes[activePartner.id];

          let newStatus = t.approvalStatus;

          // "if both said true. record it and vice versa"
          if (userVote !== undefined && partnerVote !== undefined) {
            if (userVote === true && partnerVote === true) {
              newStatus = 'approved';
              triggerConfetti();
            } else {
              newStatus = 'rejected';
            }
          }

          finalStatus = newStatus;
          finalVotes = currentVotes;

          return {
            ...t,
            approvalStatus: newStatus,
            reviewVotes: currentVotes,
          };
        }),
      useTargeted
    );

    if (finalStatus) {
      updateTransactionApprovalInCloud(txId, {
        approvalStatus: finalStatus,
        reviewVotes: finalVotes,
      });
    }
  };

  // Toggle user perspective
  const handleTogglePerspective = () => {
    triggerHaptic('light');
    setState((prev) => {
      const { activeUser: prevActive, friend: prevFriend } = resolveActiveUsers(prev);
      return {
        ...prev,
        activeUserId: prevActive.id === prev.currentUser.id ? prevFriend.id : prev.currentUser.id,
      };
    });
  };

  const handleToggleTheme = () => {
    triggerHaptic('light');
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const triggerSkeletonHandoff = (durationMs = 230) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIsHandoffActive(false);
      return;
    }

    if (handoffTimerRef.current !== null) {
      window.clearTimeout(handoffTimerRef.current);
    }

    setIsHandoffActive(true);
    handoffTimerRef.current = window.setTimeout(() => {
      setIsHandoffActive(false);
      handoffTimerRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    return () => {
      if (handoffTimerRef.current !== null) {
        window.clearTimeout(handoffTimerRef.current);
      }
    };
  }, []);

  const navigateWithHandoff = (nextNav: NavItemKey) => {
    if (nextNav === 'settings') {
      setSettingsSection('profiles');
      setIsSettingsOpen(true);
      return;
    }
    if (nextNav === 'categories') {
      setSelectedCategoryFilter('all');
    }
    if (nextNav !== activeNav) {
      setActiveNav(nextNav);
      triggerSkeletonHandoff(230);
    }
  };

  // Multi-friend selection
  const handleSelectFriend = (friendId: string) => {
    if (friendId !== state.selectedFriendId) {
      triggerSkeletonHandoff(210);
    }
    setState((prev) => {
      const targetFriend = prev.friends.find((f) => f.id === friendId) || prev.user2;
      const friendTxs = prev.friendTransactions[friendId] || [];
      return {
        ...prev,
        selectedFriendId: friendId,
        user2: targetFriend,
        transactions: friendTxs,
        activeUserId: prev.currentUser.id,
      };
    });
  };

  // Add new friend to multi-friend ledger
  const handleAddFriend = (friendData: Omit<UserProfile, 'id'>) => {
    const newId = 'user_' + Date.now();
    const newFriend: UserProfile = {
      ...friendData,
      id: newId,
    };

    setState((prev) => ({
      ...prev,
      friends: [...prev.friends, newFriend],
      selectedFriendId: newId,
      user2: newFriend,
      transactions: [],
      friendTransactions: {
        ...prev.friendTransactions,
        [newId]: [],
      },
      activeUserId: prev.currentUser.id,
    }));
    triggerHaptic('success');
  };

  // Toggle favorite status on a friend (persisted in state & cloud)
  const handleToggleFavoriteFriend = (friendId: string) => {
    setState((prev) => {
      const updatedFriends = (prev.friends || []).map((f) =>
        f.id === friendId ? { ...f, isFavorite: !f.isFavorite } : f
      );
      const updatedUser2 =
        prev.user2.id === friendId
          ? { ...prev.user2, isFavorite: !prev.user2.isFavorite }
          : prev.user2;
      return {
        ...prev,
        friends: updatedFriends,
        user2: updatedUser2,
      };
    });
  };

  // Toggle Liquid Heart appreciation on a transaction
  const handleToggleLikeTransaction = (txId: string) => {
    const targetTx = state.transactions.find((t) => t.id === txId);
    if (!targetTx) return;
    const nextTx: Transaction = { ...targetTx, isLiked: !targetTx.isLiked };
    const targetFriendId = state.selectedFriendId || activePartner.id;
    const useTargeted = !isCloudSyncBusy();
    const transform = (txs: Transaction[]) => txs.map((t) => (t.id === txId ? nextTx : t));
    const optimisticTxs = transform(state.transactions);
    const optimisticState: AppState = {
      ...state,
      transactions: optimisticTxs,
      friendTransactions: {
        ...state.friendTransactions,
        [targetFriendId]: optimisticTxs,
      },
    };

    applyTxUpdate(transform, useTargeted);

    if (useTargeted) {
      saveTransactionInCloud(targetFriendId, nextTx, optimisticState).then((cloudState) => {
        if (!cloudState && isCloudLoadedRef.current) {
          syncStateToCloud(optimisticState);
        }
      });
    }
  };

  // Monthly Budget update
  const handleUpdateBudget = (friendId: string, budget: number) => {
    setState((prev) => ({
      ...prev,
      monthlyBudgets: {
        ...prev.monthlyBudgets,
        [friendId]: budget,
      },
    }));
    triggerHaptic('success');
  };

  // Open Add modal with preset
  const handleOpenAddWithPreset = (
    preset?: SplitType,
    mode: 'simple' | 'itemized' = 'simple',
    initialCat?: Category,
    initialTxType: 'expense' | 'loan' = 'expense'
  ) => {
    triggerHaptic('light');
    setEditingTransaction(null);
    setInitialSplit(preset || 'equal_split');
    setAddInitialMode(mode);
    setAddInitialCategory(initialCat);
    setAddInitialTxType(initialTxType);
    setIsAddOpen(true);
  };

  // Save new or edited transaction
  const handleSaveTransaction = (txData: Omit<Transaction, 'id' | 'createdAt'>) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const targetFriendId = state.selectedFriendId || state.user2.id;

    const savedTx: Transaction = editingTransaction
      ? {
          ...editingTransaction,
          ...txData,
          id: editingTransaction.id,
          time: editingTransaction.time || timeStr,
          createdAt: editingTransaction.createdAt,
        }
      : {
          ...txData,
          id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          time: timeStr,
          createdAt: Date.now(),
          approvalStatus: 'pending_approval',
          approvalRequestedBy: activeUser.id,
          approvalRespondentId: activePartner.id,
        };

    const useTargetedEndpoint = !isCloudSyncBusy();
    const transform = (txs: Transaction[]) => {
      const exists = txs.some((t) => t.id === savedTx.id);
      return exists ? txs.map((t) => (t.id === savedTx.id ? savedTx : t)) : [savedTx, ...txs];
    };

    const optimisticTxs = transform(state.transactions);
    const optimisticState: AppState = {
      ...state,
      transactions: optimisticTxs,
      friendTransactions: {
        ...state.friendTransactions,
        [targetFriendId]: optimisticTxs,
      },
    };

    applyTxUpdate(transform, useTargetedEndpoint);

    if (useTargetedEndpoint) {
      const cloudSavePromise = saveTransactionInCloud(targetFriendId, savedTx, optimisticState).then(
        (cloudState) => {
          if (!cloudState && isCloudLoadedRef.current) {
            syncStateToCloud(optimisticState);
          }
        }
      );
      setEditingTransaction(null);
      triggerHaptic('success');
      return Promise.race([
        cloudSavePromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, 700)),
      ]);
    }

    setEditingTransaction(null);
    triggerHaptic('success');
    return Promise.resolve();
  };

  // Delete transaction with mutual deletion approval flow
  const handleDeleteTransaction = (id: string) => {
    const targetTx = state.transactions.find((t) => t.id === id);
    if (!targetTx) return;

    const partnerName = activePartner.name.split(' ')[0];

    // Case 1: Deletion is already pending approval
    if (targetTx.deletionStatus === 'pending_deletion') {
      if (targetTx.deletionRequestedBy === activeUser.id) {
        alert(`Deletion request is already awaiting approval from ${partnerName}.`);
      } else {
        alert(`${partnerName} has requested to delete this transaction. Please use the approval banner above to approve or reject.`);
      }
      return;
    }

    // Case 2: Unapproved pending transaction created by active user itself
    const isUnapprovedByMe =
      targetTx.approvalStatus === 'pending_approval' &&
      targetTx.approvalRequestedBy === activeUser.id;

    if (isUnapprovedByMe) {
      const useTargeted = !isCloudSyncBusy();
      applyTxUpdate((txs) => txs.filter((t) => t.id !== id), useTargeted);
      approveTransactionDeletionInCloud(id);
      triggerHaptic('light');
      return;
    }

    // Case 3: Mutual transaction (approved, settled, or created by partner) -> MUST require friend's approval
    const useTargeted = !isCloudSyncBusy();
    applyTxUpdate(
      (txs) =>
        txs.map((t) =>
          t.id === id
            ? {
                ...t,
                deletionStatus: 'pending_deletion' as const,
                deletionRequestedBy: activeUser.id,
                deletionRespondentId: activePartner.id,
              }
            : t
        ),
      useTargeted
    );

    requestTransactionDeletionInCloud(id, {
      deletionRequestedBy: activeUser.id,
      deletionRespondentId: activePartner.id,
    });

    triggerHaptic('medium');
  };

  // Approve deletion (permanently remove record from ledger and cluster)
  const handleApproveDeletion = (id: string) => {
    const useTargeted = !isCloudSyncBusy();
    applyTxUpdate((txs) => txs.filter((t) => t.id !== id), useTargeted);

    approveTransactionDeletionInCloud(id);
    triggerHaptic('success');
  };

  // Reject / Cancel deletion request (keep record active)
  const handleRejectDeletion = (id: string) => {
    const useTargeted = !isCloudSyncBusy();
    applyTxUpdate(
      (txs) =>
        txs.map((t) => {
          if (t.id === id) {
            const { deletionStatus, deletionRequestedBy, deletionRespondentId, ...rest } = t;
            return rest as Transaction;
          }
          return t;
        }),
      useTargeted
    );

    rejectTransactionDeletionInCloud(id);
    triggerHaptic('light');
  };

  // Delete friend and all their data
  const handleDeleteFriend = (friendId: string) => {
    setState((prev) => {
      const remainingFriends = prev.friends.filter((f) => f.id !== friendId);
      const newFriends = remainingFriends.length > 0 ? remainingFriends : [
        {
          id: 'user_' + Date.now(),
          name: 'Friend',
          avatar: 'F',
          color: 'purple',
        }
      ];
      const nextActiveFriend = newFriends[0];
      const updatedFriendTxs = { ...prev.friendTransactions };
      delete updatedFriendTxs[friendId];
      const nextTxs = updatedFriendTxs[nextActiveFriend.id] || [];

      return {
        ...prev,
        friends: newFriends,
        selectedFriendId: nextActiveFriend.id,
        user2: nextActiveFriend,
        transactions: nextTxs,
        friendTransactions: updatedFriendTxs,
        activeUserId: prev.currentUser.id,
      };
    });
    triggerHaptic('medium');
  };

  // Record a settlement
  const handleSettle = (amount: number, paidBy: string, beneficiaryId: string, note: string) => {
    const now = new Date();
    const roundedAmount = Math.round(amount * 100) / 100;
    const targetFriendId = state.selectedFriendId || state.user2.id;
    const settleTx: Transaction = {
      id: 'settle_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      title: 'Settled Balance',
      amount: roundedAmount,
      paidBy,
      payerOwedAmount: roundedAmount,
      beneficiaryId,
      splitType: 'you_paid_full',
      category: 'settlement',
      date: getLocalDateString(now),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      note: note.trim() || 'Settled up',
      isSettlement: true,
      createdAt: Date.now(),
      approvalStatus: 'pending_approval',
      approvalRequestedBy: activeUser.id,
      approvalRespondentId: activePartner.id,
    };

    const useTargetedEndpoint = !isCloudSyncBusy();
    const optimisticTxs = [settleTx, ...state.transactions];
    const optimisticState: AppState = {
      ...state,
      transactions: optimisticTxs,
      friendTransactions: {
        ...state.friendTransactions,
        [targetFriendId]: optimisticTxs,
      },
    };

    applyTxUpdate((txs) => [settleTx, ...txs], useTargetedEndpoint);

    if (useTargetedEndpoint) {
      const cloudSavePromise = saveTransactionInCloud(
        targetFriendId,
        settleTx,
        optimisticState
      ).then((cloudState) => {
        if (!cloudState && isCloudLoadedRef.current) {
          syncStateToCloud(optimisticState);
        }
      });
      triggerConfetti();
      triggerHaptic('success');
      return Promise.race([
        cloudSavePromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, 700)),
      ]);
    }

    triggerConfetti();
    triggerHaptic('success');
    return Promise.resolve();
  };

  // Manual cloud sync triggered from TopBar Atlas Sync button
  const handleManualSync = async () => {
    const health = await checkDatabaseHealth();
    setDbStatus(health.connected ? 'connected' : 'disconnected');
    if (!health.connected) {
      throw new Error('Database disconnected');
    }

    const currentSnapshot = getCloudSnapshotKey(state);
    if (isCloudSyncBusy() || currentSnapshot !== lastCloudSnapshotRef.current) {
      const pushed = await pushStateToCloudNow(state);
      if (!pushed) throw new Error('Cloud push failed');
      lastCloudSnapshotRef.current = currentSnapshot;
      return;
    }

    const cloudState = await fetchCloudState();
    if (cloudState) {
      setState((prev) => applyPulledCloudState(prev, cloudState));
    }
    triggerHaptic('success');
  };

  // Recurring Expenses management
  const handleAddRecurring = (expenseData: Omit<RecurringExpense, 'id'>) => {
    const newExpense: RecurringExpense = {
      ...expenseData,
      id: 'rec_' + Date.now(),
    };
    setState((prev) => ({
      ...prev,
      recurringExpenses: [...prev.recurringExpenses, newExpense],
    }));
    triggerHaptic('success');
  };

  const handleDeleteRecurring = (id: string) => {
    setState((prev) => ({
      ...prev,
      recurringExpenses: prev.recurringExpenses.filter((r) => r.id !== id),
    }));
    triggerHaptic('light');
  };

  const handleLogRecurring = (expense: RecurringExpense) => {
    const now = new Date();
    const dateStr = getLocalDateString(now);
    const currentMonthKey = dateStr.slice(0, 7);
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const owedAmount =
      expense.splitType === 'equal_split'
        ? Math.round((expense.amount / 2) * 100) / 100
        : expense.amount;

    const beneficiaryId =
      expense.paidBy === activeUser.id ? activePartner.id : activeUser.id;

    const newTx: Transaction = {
      id: 'tx_rec_' + Date.now(),
      title: `${expense.title} (${now.toLocaleDateString(undefined, { month: 'short' })})`,
      amount: expense.amount,
      paidBy: expense.paidBy,
      payerOwedAmount: owedAmount,
      beneficiaryId,
      splitType: expense.splitType,
      category: expense.category,
      date: dateStr,
      time: timeStr,
      note: `Recurring monthly bill`,
      createdAt: Date.now(),
      approvalStatus: 'pending_approval',
      approvalRequestedBy: activeUser.id,
      approvalRespondentId: activePartner.id,
    };

    setState((prev) => {
      const activeFriendId = prev.selectedFriendId || prev.user2.id;
      const updatedTxs = [newTx, ...prev.transactions];
      const updatedRecurring = prev.recurringExpenses.map((r) =>
        r.id === expense.id ? { ...r, lastLoggedMonth: currentMonthKey } : r
      );
      return {
        ...prev,
        transactions: updatedTxs,
        friendTransactions: {
          ...prev.friendTransactions,
          [activeFriendId]: updatedTxs,
        },
        recurringExpenses: updatedRecurring,
      };
    });

    triggerConfetti();
    triggerHaptic('success');
  };

  // Reset sample data to exact initial state
  const handleResetSampleData = () => {
    if (window.confirm('Reset transactions to exact demo data?')) {
      const fresh = getFreshSampleTransactions();
      setState((prev) => {
        const activeFriendId = prev.selectedFriendId || prev.user2.id;
        return {
          ...prev,
          transactions: fresh,
          friendTransactions: {
            ...prev.friendTransactions,
            [activeFriendId]: fresh,
          },
        };
      });
      setIsSettingsOpen(false);
      triggerHaptic('medium');
    }
  };

  // Clear all data
  const handleClearAll = () => {
    setState((prev) => {
      const activeFriendId = prev.selectedFriendId || prev.user2.id;
      return {
        ...prev,
        transactions: [],
        friendTransactions: {
          ...prev.friendTransactions,
          [activeFriendId]: [],
        },
      };
    });
    setIsSettingsOpen(false);
    triggerHaptic('medium');
  };

  const handleUpdateState = (partial: Partial<AppState>) => {
    setState((prev) => {
      const next = { ...prev, ...partial };
      if (partial.user1) {
        next.currentUser = partial.user1;
      }
      if (partial.user2 && !partial.friends) {
        next.friends = (prev.friends || []).map((f) => (f.id === partial.user2!.id ? partial.user2! : f));
      }
      return next;
    });
  };

  const handleUpdateShortcut = (id: keyof KeyboardShortcuts, newKey: string) => {
    setState((prev) => ({
      ...prev,
      shortcuts: {
        ...(prev.shortcuts || DEFAULT_KEYBOARD_SHORTCUTS),
        [id]: newKey,
      },
    }));
  };

  const handleResetShortcuts = () => {
    setState((prev) => ({
      ...prev,
      shortcuts: DEFAULT_KEYBOARD_SHORTCUTS,
    }));
  };

  // Keyboard Shortcuts (Ctrl+K for search, custom bindings for actions)
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Global search focus: Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('topbar-global-search') as HTMLInputElement | null;
        if (searchInput) searchInput.focus();
        return;
      }

      // Do not intercept browser/OS modifier shortcuts (e.g. Ctrl+T, Ctrl+P, Ctrl+N)
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      const activeShortcuts = state.shortcuts || DEFAULT_KEYBOARD_SHORTCUTS;

      // Handle close modal key (e.g. Escape or custom binding)
      if (matchesKey(e.key, activeShortcuts.closeModal)) {
        const activeEl = document.activeElement as HTMLElement | null;
        if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
          activeEl.blur();
        }
        closeAllModals();
        return;
      }

      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (matchesKey(e.key, activeShortcuts.newExpense)) {
        e.preventDefault();
        handleOpenAddWithPreset('equal_split');
      } else if (matchesKey(e.key, activeShortcuts.settle)) {
        e.preventDefault();
        setIsSettleOpen(true);
      } else if (matchesKey(e.key, activeShortcuts.perspective)) {
        e.preventDefault();
        handleTogglePerspective();
      } else if (matchesKey(e.key, activeShortcuts.toggleTheme)) {
        e.preventDefault();
        handleToggleTheme();
      } else if (matchesKey(e.key, activeShortcuts.shortcutsGuide)) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated, state.shortcuts]);

  // Period-filtered transactions driven by GreetingRow selector
  const periodTransactions = useMemo(() => {
    if (selectedPeriod === 'All Time') return state.transactions;

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    return state.transactions.filter((tx) => {
      if (!tx.date) return false;
      const parts = tx.date.split('-').map((n) => parseInt(n, 10));
      if (parts.length < 3 || parts.some(isNaN)) return false;
      const [y, m] = parts;

      if (selectedPeriod === 'This Month') {
        return y === curYear && m - 1 === curMonth;
      }
      if (selectedPeriod === 'Last Month') {
        const prev = new Date(curYear, curMonth - 1, 1);
        return y === prev.getFullYear() && m - 1 === prev.getMonth();
      }
      if (selectedPeriod === 'This Year') {
        return y === curYear;
      }
      if (selectedPeriod === 'Last 30 Days') {
        const thresholdDate = new Date();
        thresholdDate.setDate(thresholdDate.getDate() - 30);
        return tx.date >= getLocalDateString(thresholdDate);
      }
      return true;
    });
  }, [state.transactions, selectedPeriod]);

  // Balance calculations (All-time for overall friend status, period-scoped for dashboard KPIs)
  const balanceSummary = useMemo(() => {
    return calculateBalance(state.transactions, activeUser.id, activePartner.id);
  }, [state.transactions, activeUser.id, activePartner.id]);

  const periodBalanceSummary = useMemo(() => {
    return calculateBalance(periodTransactions, activeUser.id, activePartner.id);
  }, [periodTransactions, activeUser.id, activePartner.id]);

  const displayNetBalance = periodBalanceSummary.netBalance;
  const displayLent = periodBalanceSummary.owedToActiveUser;
  const displayBorrowed = periodBalanceSummary.owedByActiveUser;
  const displaySettled = periodBalanceSummary.settledTotal;
  const displayTxCount = periodTransactions.length;

  const currentUserName = activeUser?.name || 'MegaTron';

  // Filtered transactions for search query & selected period
  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) return periodTransactions;
    const q = searchQuery.toLowerCase();
    return periodTransactions.filter(
      (tx) =>
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        (tx.note && tx.note.toLowerCase().includes(q)) ||
        tx.amount.toString().includes(q)
    );
  }, [periodTransactions, searchQuery]);

  // Dynamic Category breakdown & spend metrics for SpendingOverviewCard
  const { totalSpent, userSpent, totalShared, categoryStats, userCategoryStats } = useMemo(() => {
    // Filter out settlements, cash loans, and unapproved transactions
    const validExpenseTxs = periodTransactions.filter((t) => {
      if (t.isSettlement || t.category === 'settlement' || t.type === 'settlement') return false;
      if (t.isLoan || t.category === 'loan' || t.type === 'loan') return false;
      if (
        t.approvalStatus === 'pending_approval' ||
        t.approvalStatus === 'on_hold' ||
        t.approvalStatus === 'disputed_review' ||
        t.approvalStatus === 'rejected'
      ) {
        return false;
      }
      return true;
    });

    let totalSharedAmount = 0;
    let totalUserAmount = 0;
    const sharedCategoryMap: Partial<Record<Category, number>> = {};
    const userCategoryMap: Partial<Record<Category, number>> = {};

    for (const t of validExpenseTxs) {
      const txAmt = t.amount || 0;
      totalSharedAmount += txAmt;
      sharedCategoryMap[t.category] = (sharedCategoryMap[t.category] || 0) + txAmt;

      // Active user's personal share of this expense
      let uShare = 0;
      if (t.paidBy === activeUser.id) {
        // Active user paid upfront, friend owes t.payerOwedAmount
        uShare = Math.max(0, txAmt - (t.payerOwedAmount || 0));
      } else if (t.paidBy === activePartner.id) {
        // Friend paid upfront, active user owes t.payerOwedAmount
        uShare = t.payerOwedAmount || 0;
      } else {
        uShare = txAmt / 2;
      }

      totalUserAmount += uShare;
      userCategoryMap[t.category] = (userCategoryMap[t.category] || 0) + uShare;
    }

    const neonPalette = [
      { color: '#fb923c', glow: 'rgba(251, 146, 60, 0.7)' },
      { color: '#c084fc', glow: 'rgba(192, 132, 252, 0.7)' },
      { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.7)' },
      { color: '#e879f9', glow: 'rgba(232, 121, 249, 0.7)' },
      { color: '#34d399', glow: 'rgba(52, 211, 153, 0.7)' },
      { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.7)' },
    ];

    const buildStats = (catMap: Partial<Record<Category, number>>, total: number) => {
      const sorted = Object.entries(catMap)
        .map(([cat, amt]) => ({
          category: cat as Category,
          amount: amt,
          percentage: total > 0 ? Math.round((amt / total) * 100) : 0,
        }))
        .filter((item) => item.amount > 0)
        .sort((a, b) => b.amount - a.amount);

      const topEntries = sorted.slice(0, 3);
      const restAmount = sorted.slice(3).reduce((acc, item) => acc + item.amount, 0);
      const combined =
        restAmount > 0.01 && total > 0
          ? [
              ...topEntries,
              {
                category: 'other' as Category,
                amount: restAmount,
                percentage: Math.max(1, 100 - topEntries.reduce((s, e) => s + e.percentage, 0)),
              },
            ]
          : topEntries;

      return combined.map((item, idx) => {
        const catMeta = CATEGORIES[item.category];
        const palette = neonPalette[idx % neonPalette.length];
        return {
          name: item.category === 'other' && restAmount > 0.01 ? 'Other' : (catMeta ? catMeta.label : item.category),
          amount: Math.round(item.amount * 100) / 100,
          percentage: item.percentage,
          color: palette.color,
          glowColor: palette.glow,
        };
      });
    };

    return {
      userSpent: Math.round(totalUserAmount * 100) / 100,
      totalShared: Math.round(totalSharedAmount * 100) / 100,
      totalSpent: Math.round(totalUserAmount * 100) / 100,
      userCategoryStats: buildStats(userCategoryMap, totalUserAmount),
      categoryStats: buildStats(sharedCategoryMap, totalSharedAmount),
    };
  }, [periodTransactions, activeUser.id, activePartner.id]);

  // Dynamic This Month vs Last Month for ThisMonthCard
  const { thisMonthSpend, lastMonthSpend, momPercentChange, isMomIncrease } = useMemo(() => {
    const validExpenseTxs = state.transactions.filter((t) => {
      if (t.isSettlement || t.category === 'settlement' || t.type === 'settlement') return false;
      if (t.isLoan || t.category === 'loan' || t.type === 'loan') return false;
      if (
        t.approvalStatus === 'pending_approval' ||
        t.approvalStatus === 'on_hold' ||
        t.approvalStatus === 'disputed_review' ||
        t.approvalStatus === 'rejected'
      ) {
        return false;
      }
      return true;
    });

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const getMonthUserSpend = (year: number, month: number) => {
      const monthTxs = validExpenseTxs.filter((t) => {
        if (!t.date) return false;
        const parts = t.date.split('-');
        if (parts.length < 2) return false;
        return parseInt(parts[0], 10) === year && parseInt(parts[1], 10) - 1 === month;
      });

      return monthTxs.reduce((sum, t) => {
        let uShare = 0;
        if (t.paidBy === activeUser.id) {
          uShare = Math.max(0, t.amount - (t.payerOwedAmount || 0));
        } else if (t.paidBy === activePartner.id) {
          uShare = t.payerOwedAmount || 0;
        } else {
          uShare = t.amount / 2;
        }
        return sum + uShare;
      }, 0);
    };

    const currentSpend = getMonthUserSpend(currentYear, currentMonth);

    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const prevYear = prevMonthDate.getFullYear();
    const prevMonth = prevMonthDate.getMonth();
    const prevSpend = getMonthUserSpend(prevYear, prevMonth);

    let change = 0;
    if (prevSpend > 0) {
      change = Math.round(((currentSpend - prevSpend) / prevSpend) * 100);
    } else if (currentSpend > 0) {
      change = 100;
    }

    return {
      thisMonthSpend: Math.round(currentSpend * 100) / 100,
      lastMonthSpend: Math.round(prevSpend * 100) / 100,
      momPercentChange: Math.abs(change),
      isMomIncrease: change >= 0,
    };
  }, [state.transactions, activeUser.id, activePartner.id]);

  if (!isAuthenticated) {
    return (
      <PinLoginScreen
        currentUser={state.currentUser}
        friends={state.friends}
        onLoginSuccess={handleLoginSuccess}
        sessionTerminatedReason={sessionTerminatedReason}
        onClearTerminatedReason={() => setSessionTerminatedReason(null)}
      />
    );
  }

  return (
    <div className={`min-h-screen flex flex-row overflow-x-hidden font-sans relative transition-colors duration-300 print:min-h-0 print:bg-white print:text-slate-900 print:block ${
      state.theme === 'dark'
        ? 'bg-[#06040d] text-white selection:bg-cyan-500 selection:text-black'
        : 'bg-gradient-to-br from-[#e0f2fe] via-[#f7f4fc] to-[#fef2eb] text-[#1e1b4b] selection:bg-orange-300 selection:text-slate-900'
    }`}>
      {/* Background Bioluminescent Glowing Ambient Tubes & Waves */}
      <AmbientNeonBackground theme={state.theme} />

      {/* Left Sidebar Navigation */}
      <Sidebar
        activeNav={activeNav}
        onSelectNav={navigateWithHandoff}
        onOpenUpgrade={() => setIsProOpen(true)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main App Workspace (Right of Sidebar) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen px-4 sm:px-6 py-2.5 relative z-10 overflow-y-auto print:p-0 print:min-h-0 print:overflow-visible print:block">
        {/* Top Header Bar */}
        <TopBar
          currentUser={activeUser}
          activePartner={activePartner}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          transactions={state.transactions}
          friends={state.friends}
          currency={state.currency}
          onSelectFriend={handleSelectFriend}
          onSelectTransaction={(tx) => {
            setEditingTransaction(tx);
            setIsAddOpen(true);
          }}
          onOpenNotifications={() => setIsNotificationsOpen((prev) => !prev)}
          onToggleTheme={handleToggleTheme}
          onTogglePerspective={handleTogglePerspective}
          onOpenProfile={() => {
            setSettingsSection('profiles');
            setIsSettingsOpen(true);
          }}
          onLockApp={handleLockApp}
          onChangePin={() => {
            setSettingsSection('security');
            setIsSettingsOpen(true);
          }}
          onOpenBackupSettings={() => {
            setSettingsSection('data');
            setIsSettingsOpen(true);
          }}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          notificationAnchorRef={notificationAnchorRef}
          notificationsPopover={
            <NotificationPopover
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
              anchorRef={notificationAnchorRef}
              transactions={state.transactions}
              activeFriend={activePartner}
              currency={state.currency}
              acknowledgedIds={acknowledgedNotifications}
              onAcknowledge={handleAcknowledgeNotification}
              onAcknowledgeAll={handleAcknowledgeAllNotifications}
            />
          }
          theme={state.theme}
          dbStatus={dbStatus}
          onSyncNow={handleManualSync}
          hasUnreadNotifications={state.transactions.some((t) => !acknowledgedNotifications.includes(t.id))}
        />

        {/* Approval Requests & 72-Hour Hold Dispute Banner */}
        <ApprovalRequestsBanner
          transactions={state.transactions}
          currentUser={activeUser}
          activeFriend={activePartner}
          currency={state.currency}
          onAccept={handleAcceptTransaction}
          onDeny={handleDenyTransaction}
          onVoteReview={handleVoteReview}
          onFastForwardHold={handleFastForwardHold}
          onApproveDeletion={handleApproveDeletion}
          onRejectDeletion={handleRejectDeletion}
        />

        {/* View Switcher with Skeleton Handoffs */}
        {isHandoffActive ? (
          <div className="pb-20 print:hidden">
            <SkeletonHandoff view={activeNav} />
          </div>
        ) : activeNav === 'dashboard' ? (
          <div className="w-full flex flex-col gap-3 pb-20 animate-handoffReveal">
            {/* Greeting Row */}
            <GreetingRow
              userName={currentUserName}
              selectedPeriod={selectedPeriod}
              onPeriodChange={(period) => setSelectedPeriod(period)}
            />

            {/* Dashboard 2-Column Responsive Layout matching screenshot */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start max-w-[1360px]">
              {/* Left/Center Main Column */}
              <div className="lg:col-span-8 flex flex-col gap-4">
                {/* Row 1: Net Balance Card + 2x2 Stat Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch md:h-[195px]">
                  {/* Net Balance Card */}
                  <div className="md:col-span-7 flex flex-col h-full">
                    <NetBalanceHero
                      netBalance={displayNetBalance}
                      currency={state.currency}
                      onInfoClick={() => setIsBalanceInfoOpen(true)}
                      onShareClick={() => setIsShareOpen(true)}
                      theme={state.theme}
                    />
                  </div>

                  {/* 2x2 Stat Cards */}
                  <div className="md:col-span-5 flex flex-col justify-between h-full">
                    <StatCardsGrid
                      lentAmount={displayLent}
                      settledAmount={displaySettled}
                      borrowedAmount={displayBorrowed}
                      transactionCount={displayTxCount}
                      currency={state.currency}
                      onLentClick={() => handleOpenAddWithPreset('you_paid_full')}
                      onSettledClick={() => setIsSettleOpen(true)}
                      onBorrowedClick={() => handleOpenAddWithPreset('friend_paid_full')}
                      onTransactionsClick={() => navigateWithHandoff('transactions')}
                    />
                  </div>
                </div>

                {/* Row 2: Quick Actions */}
                <QuickActionsRow
                  onAddExpense={() => handleOpenAddWithPreset('equal_split', 'simple', undefined, 'expense')}
                  onLoan={() => handleOpenAddWithPreset('you_paid_full', 'simple', 'loan', 'loan')}
                  onSplitBill={() => handleOpenAddWithPreset('equal_split', 'itemized', undefined, 'expense')}
                  onRecordPayment={() => setIsSettleOpen(true)}
                  onRecurringBills={() => setIsRecurringOpen(true)}
                  onCustomSplit={() => handleOpenAddWithPreset('custom', 'simple', undefined, 'expense')}
                />

                {/* Row 3: Recent Transactions Card */}
                <RecentTransactionsCard
                  transactions={filteredTransactions}
                  currentUser={activeUser}
                  activeFriend={activePartner}
                  currency={state.currency}
                  onViewAll={() => navigateWithHandoff('transactions')}
                  onSelectTransaction={(tx) => {
                    setEditingTransaction(tx);
                    setIsAddOpen(true);
                  }}
                  onDeleteTransaction={handleDeleteTransaction}
                  onToggleLikeTransaction={handleToggleLikeTransaction}
                />
              </div>

              {/* Right Column */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                {/* Spending Overview Donut Chart */}
                <SpendingOverviewCard
                  totalSpent={totalSpent}
                  userSpent={userSpent}
                  totalShared={totalShared}
                  currency={state.currency}
                  categories={categoryStats}
                  userCategories={userCategoryStats}
                  sharedCategories={categoryStats}
                  onCategoryClick={(catName) => {
                    const matched = Object.values(CATEGORIES).find((c) => c.label === catName);
                    setSelectedCategoryFilter(matched ? matched.id : 'all');
                    setActiveNav('categories');
                    triggerSkeletonHandoff(230);
                  }}
                />

                {/* This Month Comparison Card */}
                <ThisMonthCard
                  lastMonthSpent={lastMonthSpend}
                  thisMonthSpent={thisMonthSpend}
                  percentChange={momPercentChange}
                  isIncrease={isMomIncrease}
                  currency={state.currency}
                  onClick={() => navigateWithHandoff('analytics')}
                />

                {/* Friends Card */}
                <FriendsCard
                  friend={activePartner}
                  friendCount={state.friends.length || 1}
                  transactionCount={state.transactions.length}
                  netBalance={balanceSummary.netBalance}
                  currency={state.currency}
                  onViewAll={() => navigateWithHandoff('friends')}
                  onSelectFriend={(id) => handleSelectFriend(id)}
                  onAddFriend={() => setIsAddFriendOpen(true)}
                  onToggleFavoriteFriend={handleToggleFavoriteFriend}
                />
              </div>
            </div>

            {/* Floating UI Insight Cards + Logo Marquee */}
            <div className="flex flex-col gap-4 max-w-[1360px] mt-1">
              <DashboardFloatingCards
                netBalance={displayNetBalance}
                currency={state.currency}
                activePartnerName={activePartner.name}
                topCategory={categoryStats[0]}
                thisMonthSpent={thisMonthSpend}
                lastMonthSpent={lastMonthSpend}
                onSettleClick={() => setIsSettleOpen(true)}
                onCategoryClick={() => {
                  const topName = categoryStats[0]?.name;
                  const matched = topName
                    ? Object.values(CATEGORIES).find((c) => c.label === topName)
                    : undefined;
                  setSelectedCategoryFilter(matched ? matched.id : 'all');
                  navigateWithHandoff('categories');
                }}
                onAnalyticsClick={() => navigateWithHandoff('analytics')}
              />
              <LogoMarquee />
            </div>
          </div>
        ) : activeNav === 'transactions' ? (
          /* Full Transactions Ledger View */
          <div className="w-full max-w-4xl mx-auto py-4 pb-20 animate-handoffReveal">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <h2 className="text-2xl font-bold">All Transactions</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Complete transaction history with {activePartner.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <MagneticButton
                  type="button"
                  onClick={() => navigateWithHandoff('dashboard')}
                  magneticStrength={0.22}
                  magneticMaxOffset={6}
                  className="px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 text-xs font-semibold hover:bg-purple-50 dark:hover:bg-white/5 transition-colors"
                >
                  ← Dashboard
                </MagneticButton>
                <MagneticButton
                  onClick={() => handleOpenAddWithPreset('equal_split')}
                  magneticStrength={0.26}
                  magneticMaxOffset={7}
                  className="px-4 py-2 rounded-xl btn-neon-cyan text-xs font-bold uppercase tracking-wider"
                >
                  + Add Expense
                </MagneticButton>
              </div>
            </div>
            <TransactionList
              state={state}
              externalSearchQuery={searchQuery}
              onEdit={(tx) => {
                setEditingTransaction(tx);
                setIsAddOpen(true);
              }}
              onDelete={handleDeleteTransaction}
              onAddNew={() => handleOpenAddWithPreset('equal_split')}
              onToggleLike={handleToggleLikeTransaction}
            />
          </div>
        ) : activeNav === 'analytics' ? (
          /* Full Analytics View */
          <div className="w-full max-w-4xl mx-auto py-4 pb-20 animate-handoffReveal print:max-w-none print:py-0 print:m-0">
            <div className="mb-4 print:hidden">
              <MagneticButton
                type="button"
                onClick={() => navigateWithHandoff('dashboard')}
                magneticStrength={0.22}
                magneticMaxOffset={6}
                className="px-3.5 py-2 rounded-xl border border-purple-200 dark:border-purple-500/30 text-xs font-semibold hover:bg-purple-50 dark:hover:bg-white/5 transition-colors"
              >
                ← Back to Dashboard
              </MagneticButton>
            </div>
            <AnalyticsView
              state={state}
              onUpdateBudget={handleUpdateBudget}
            />
          </div>
        ) : activeNav === 'friends' ? (
          /* Full Friends Management View */
          <div className="pb-20 animate-handoffReveal">
            <FriendsView
              state={state}
              searchQuery={searchQuery}
              onSelectFriend={handleSelectFriend}
              onAddFriend={() => setIsAddFriendOpen(true)}
              onDeleteFriend={handleDeleteFriend}
              onToggleFavoriteFriend={handleToggleFavoriteFriend}
              onOpenSettle={(id) => {
                handleSelectFriend(id);
                setIsSettleOpen(true);
              }}
              onOpenShare={(id) => {
                handleSelectFriend(id);
                setIsShareOpen(true);
              }}
              onViewTransactions={(id) => {
                handleSelectFriend(id);
                navigateWithHandoff('transactions');
              }}
              onBackToDashboard={() => navigateWithHandoff('dashboard')}
            />
          </div>
        ) : activeNav === 'settlements' ? (
          /* Full Settlements View */
          <div className="pb-20 animate-handoffReveal">
            <SettlementsView
              state={state}
              onOpenSettle={() => setIsSettleOpen(true)}
              onOpenShare={() => setIsShareOpen(true)}
              onBackToDashboard={() => navigateWithHandoff('dashboard')}
              onSelectTransaction={(tx) => {
                setEditingTransaction(tx);
                setIsAddOpen(true);
              }}
              onDeleteTransaction={handleDeleteTransaction}
            />
          </div>
        ) : activeNav === 'categories' ? (
          /* Full Categories Breakdown View */
          <div className="pb-20 animate-handoffReveal">
            <CategoriesView
              state={state}
              initialCategory={selectedCategoryFilter}
              onBackToDashboard={() => navigateWithHandoff('dashboard')}
              onSelectTransaction={(tx) => {
                setEditingTransaction(tx);
                setIsAddOpen(true);
              }}
              onDeleteTransaction={handleDeleteTransaction}
              onAddNewExpense={(cat) => handleOpenAddWithPreset('equal_split', 'simple', cat)}
            />
          </div>
        ) : null}
      </div>

      {/* Floating Tap Pill Guide */}
      <TapPillGuide
        activeNav={activeNav}
        onAddExpense={() => handleOpenAddWithPreset('equal_split', 'simple', undefined, 'expense')}
        onToggleTheme={handleToggleTheme}
        onOpenSettle={() => setIsSettleOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onFocusSearch={() => {
          const searchInput = document.getElementById('topbar-global-search') as HTMLInputElement | null;
          searchInput?.focus();
          searchInput?.select();
        }}
      />

      {/* Modals */}
      <AddTransactionModal
        isOpen={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setEditingTransaction(null);
        }}
        state={state}
        onSave={handleSaveTransaction}
        onDelete={handleDeleteTransaction}
        editingTransaction={editingTransaction}
        initialSplitType={initialSplit}
        initialMode={addInitialMode}
        initialCategory={addInitialCategory}
        initialTxType={addInitialTxType}
      />

      <SettleModal
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        state={state}
        onSettle={handleSettle}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        state={state}
      />

      <BalanceInfoModal
        isOpen={isBalanceInfoOpen}
        onClose={() => setIsBalanceInfoOpen(false)}
        netBalance={balanceSummary.netBalance}
        totalLent={balanceSummary.owedToActiveUser}
        totalBorrowed={balanceSummary.owedByActiveUser}
        settledTotal={balanceSummary.settledTotal}
        currency={state.currency}
        activeUser={activeUser}
        friend={activePartner}
        onOpenSettle={() => setIsSettleOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        state={state}
        onUpdateState={handleUpdateState}
        onResetSampleData={handleResetSampleData}
        onClearAll={handleClearAll}
        onDeleteFriend={handleDeleteFriend}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        initialSection={settingsSection}
      />

      <RecurringExpensesModal
        isOpen={isRecurringOpen}
        onClose={() => setIsRecurringOpen(false)}
        state={state}
        onAddRecurring={handleAddRecurring}
        onDeleteRecurring={handleDeleteRecurring}
        onLogRecurring={handleLogRecurring}
      />

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
        shortcuts={state.shortcuts || DEFAULT_KEYBOARD_SHORTCUTS}
        onUpdateShortcut={handleUpdateShortcut}
        onResetShortcuts={handleResetShortcuts}
      />

      <ProModal
        isOpen={isProOpen}
        onClose={() => setIsProOpen(false)}
      />

      <AddFriendModal
        isOpen={isAddFriendOpen}
        onClose={() => setIsAddFriendOpen(false)}
        onAddFriend={handleAddFriend}
      />
    </div>
  );
}

export default App;
