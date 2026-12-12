import { AppState, DEFAULT_KEYBOARD_SHORTCUTS, KeyboardShortcuts, Transaction, UserProfile } from '../types';
import { DEFAULT_CURRENCY } from './currencies';

const STORAGE_KEY = 'netzero_dashboard_v6';

export const INITIAL_USER_1: UserProfile = {
  id: 'user_1',
  name: 'MegaTron',
  avatar: 'M',
  color: 'purple',
  pin: '8181',
  upiId: 'megatron@upi',
  paypalUser: 'megatron',
  venmoUser: 'megatron-pay',
};

export const INITIAL_USER_2: UserProfile = {
  id: 'user_2',
  name: 'Sam',
  avatar: 'S',
  color: 'purple',
  pin: '1234',
  upiId: 'sam@upi',
  paypalUser: 'sam',
  venmoUser: 'sam-pay',
};

export function getFreshSampleTransactions(): Transaction[] {
  return [
    {
      id: 'tx_1',
      title: 'Dinner',
      amount: 25.0,
      paidBy: 'user_1',
      payerOwedAmount: 25.0,
      beneficiaryId: 'user_2',
      splitType: 'you_paid_full',
      category: 'food',
      date: '2026-11-12',
      time: '20:15',
      note: 'Dinner with Sam',
      createdAt: 1794460000000,
    },
    {
      id: 'tx_2',
      title: 'Movie Tickets',
      amount: 21.75,
      paidBy: 'user_1',
      payerOwedAmount: 21.75,
      beneficiaryId: 'user_2',
      splitType: 'you_paid_full',
      category: 'entertainment',
      date: '2026-11-10',
      time: '19:30',
      note: 'Movie tickets with Sam',
      createdAt: 1794300000000,
    },
    {
      id: 'tx_3',
      title: 'Cab',
      amount: 9.25,
      paidBy: 'user_2',
      payerOwedAmount: 9.25,
      beneficiaryId: 'user_1',
      splitType: 'friend_paid_full',
      category: 'transport',
      date: '2026-11-08',
      time: '22:45',
      note: 'Cab ride for you',
      createdAt: 1794100000000,
    },
  ];
}

export const SAMPLE_TRANSACTIONS: Transaction[] = getFreshSampleTransactions();

export const DEFAULT_FRIENDS: UserProfile[] = [INITIAL_USER_2];

export const DEFAULT_STATE: AppState = {
  currentUser: INITIAL_USER_1,
  friends: DEFAULT_FRIENDS,
  selectedFriendId: INITIAL_USER_2.id,
  user1: INITIAL_USER_1,
  user2: INITIAL_USER_2,
  activeUserId: 'user_1',
  currency: DEFAULT_CURRENCY,
  transactions: SAMPLE_TRANSACTIONS,
  friendTransactions: {
    [INITIAL_USER_2.id]: SAMPLE_TRANSACTIONS,
  },
  monthlyBudgets: {},
  recurringExpenses: [],
  theme: 'dark',
  shortcuts: DEFAULT_KEYBOARD_SHORTCUTS,
};

export function stripBestieSuffix(name?: string): string {
  if (!name) return '';
  return name.replace(/\s*\([Bb]estie\)/gi, '').trim();
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);

    const rawName = (parsed.currentUser?.name || parsed.user1?.name || '').trim();
    const cleanName = stripBestieSuffix(rawName && rawName !== 'Me (Alex)' ? rawName : 'MegaTron') || 'MegaTron';

    const currentUser: UserProfile = {
      ...INITIAL_USER_1,
      ...(parsed.currentUser || parsed.user1 || {}),
      id: INITIAL_USER_1.id,
      name: cleanName,
      avatar: cleanName.charAt(0).toUpperCase(),
      pin: parsed.currentUser?.pin || parsed.user1?.pin || '8181',
    };

    let friends: UserProfile[] = Array.isArray(parsed.friends) && parsed.friends.length > 0
      ? parsed.friends.map((f: UserProfile, idx: number) => {
          const rawFriendName = stripBestieSuffix(f.name || '');
          const friendName = rawFriendName || (idx === 0 ? 'Sam' : `Friend ${idx + 1}`);
          return {
            ...f,
            name: friendName,
            avatar: friendName.charAt(0).toUpperCase(),
            pin: f.pin || (idx === 0 ? '1234' : String(1200 + idx)),
          };
        })
      : [INITIAL_USER_2];

    let selectedFriendId = parsed.selectedFriendId || friends[0].id;
    let activeFriend = friends.find((f) => f.id === selectedFriendId) || friends[0];
    const activeFriendName = stripBestieSuffix(activeFriend.name || '') || 'Sam';
    activeFriend = {
      ...activeFriend,
      name: activeFriendName,
      avatar: activeFriendName.charAt(0).toUpperCase(),
    };
    selectedFriendId = activeFriend.id;

    // Load friendTransactions
    let friendTransactions: Record<string, Transaction[]> =
      parsed.friendTransactions && typeof parsed.friendTransactions === 'object'
        ? parsed.friendTransactions
        : {};

    const hasOldPizzaData = Array.isArray(parsed.transactions) &&
      parsed.transactions.some((t: Transaction) => t.title && t.title.includes('Pizza'));

    if (!friendTransactions[selectedFriendId] || hasOldPizzaData) {
      friendTransactions[selectedFriendId] = SAMPLE_TRANSACTIONS;
    }

    const currentTransactions = friendTransactions[selectedFriendId] || SAMPLE_TRANSACTIONS;

    const activeUserId =
      parsed.activeUserId === activeFriend.id ? activeFriend.id : currentUser.id;

    const shortcuts: KeyboardShortcuts = {
      ...DEFAULT_KEYBOARD_SHORTCUTS,
      ...(parsed.shortcuts || {}),
    };

    return {
      ...DEFAULT_STATE,
      ...parsed,
      currentUser,
      friends,
      selectedFriendId,
      user1: currentUser,
      user2: activeFriend,
      activeUserId,
      currency: parsed.currency && parsed.currency.code ? parsed.currency : DEFAULT_CURRENCY,
      transactions: currentTransactions,
      friendTransactions,
      monthlyBudgets: parsed.monthlyBudgets || {},
      recurringExpenses: Array.isArray(parsed.recurringExpenses) ? parsed.recurringExpenses : [],
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      shortcuts,
    };
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
    return DEFAULT_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    const sanitizedState: AppState = {
      ...state,
      currentUser: {
        ...state.currentUser,
        name: stripBestieSuffix(state.currentUser.name) || 'MegaTron',
      },
      user1: {
        ...state.user1,
        name: stripBestieSuffix(state.user1.name) || 'MegaTron',
      },
      user2: {
        ...state.user2,
        name: stripBestieSuffix(state.user2.name) || 'Sam',
      },
      friends: (state.friends || []).map((f) => ({
        ...f,
        name: stripBestieSuffix(f.name) || 'Friend',
      })),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizedState));
  } catch (e) {
    console.error('Failed to save state to localStorage:', e);
  }
}

function escapeCsvCell(value?: string): string {
  return `"${(value || '').replace(/"/g, '""')}"`;
}

export function exportToCSV(transactions: Transaction[], state: AppState): string {
  const headers = ['Date', 'Time', 'Title', 'Category', 'Total Amount', 'Paid By', 'Owed Amount', 'Split Type', 'Note'];
  const getUserName = (id: string) => {
    if (id === state.currentUser.id) return state.currentUser.name;
    return state.friends?.find((f) => f.id === id)?.name || state.user2.name;
  };

  const rows = transactions.map((t) => [
    escapeCsvCell(t.date),
    escapeCsvCell(t.time),
    escapeCsvCell(t.title),
    escapeCsvCell(t.category),
    (t.amount || 0).toFixed(2),
    escapeCsvCell(getUserName(t.paidBy)),
    (t.payerOwedAmount || 0).toFixed(2),
    escapeCsvCell(t.splitType),
    escapeCsvCell(t.note),
  ]);

  // Include UTF-8 BOM for flawless Excel opening
  return '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
