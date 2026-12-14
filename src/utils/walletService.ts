import type {
  Transaction,
  TransactionFilter,
  TransactionSort,
  WalletMutationResult,
  WalletProfile,
  WalletState,
} from '../types/wallet';

export const STUDENT_ROLL_NUMBER = '2601040013';
export const INITIAL_CREDITS = 10;
export const STORAGE_KEY = 'credit_wallet_ledger_v1';

let txSequenceCounter = 0;

export function roundCredits(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCredits(value: number, forceDecimals = false): string {
  const rounded = roundCredits(value);
  if (forceDecimals) {
    return rounded.toFixed(2);
  }
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export function generateTransactionId(existingIds?: Set<string>): string {
  let candidate = '';
  let attempts = 0;
  do {
    txSequenceCounter = (txSequenceCounter + 1) % 10000;
    const timePart = Date.now().toString(36).toUpperCase().slice(-5);
    const seqPart = String(txSequenceCounter).padStart(3, '0');
    const randPart = Math.random().toString(36).substring(2, 5).toUpperCase();
    candidate = `CW-${timePart}-${seqPart}${randPart}`;
    attempts += 1;
  } while (existingIds && existingIds.has(candidate) && attempts < 20);
  return candidate;
}

function generateWalletId(): string {
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `CW-2601-${suffix}`;
}

function formatDateTime(ts: number): { date: string; time: string } {
  const d = new Date(ts);
  const date = d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return { date, time };
}

function createDefaultProfile(overrides?: Partial<WalletProfile>): WalletProfile {
  const now = new Date();
  const createdDate = now.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  return {
    displayName: overrides?.displayName?.trim() || 'Demo User',
    walletId: overrides?.walletId || generateWalletId(),
    createdAt: overrides?.createdAt || createdDate,
    rollNumber: STUDENT_ROLL_NUMBER,
  };
}

/**
 * Computes canonical balance & totals directly from the transaction ledger,
 * guaranteeing CURRENT BALANCE = INITIAL BALANCE + TOTAL CREDITS ADDED - TOTAL CREDITS SPENT.
 */
export function reconcileWalletFromTransactions(
  transactions: Transaction[],
  profile: WalletProfile
): WalletState {
  const ordered = [...transactions].sort((a, b) => a.timestamp - b.timestamp);

  let initialBalance = 0;
  let totalAdded = 0;
  let totalSpent = 0;

  for (const tx of ordered) {
    if (tx.type === 'INITIAL_BALANCE') {
      initialBalance = roundCredits(initialBalance + tx.amount);
    } else if (tx.type === 'CREDIT_ADDITION') {
      totalAdded = roundCredits(totalAdded + tx.amount);
    } else if (tx.type === 'CREDIT_SPENDING') {
      totalSpent = roundCredits(totalSpent + tx.amount);
    }
  }

  const currentBalance = roundCredits(initialBalance + totalAdded - totalSpent);

  return {
    initialBalance,
    currentBalance,
    totalAdded,
    totalSpent,
    transactions: ordered,
    profile: {
      ...profile,
      rollNumber: STUDENT_ROLL_NUMBER,
    },
  };
}

export function createInitialWalletState(existingProfile?: Partial<WalletProfile>): WalletState {
  const now = Date.now();
  const { date, time } = formatDateTime(now);
  const initialTx: Transaction = {
    id: generateTransactionId(),
    timestamp: now,
    date,
    time,
    description: 'Initial Wallet Allocation',
    type: 'INITIAL_BALANCE',
    amount: INITIAL_CREDITS,
    previousBalance: 0,
    updatedBalance: INITIAL_CREDITS,
    status: 'COMPLETED',
  };

  const profile = createDefaultProfile(existingProfile);
  return reconcileWalletFromTransactions([initialTx], profile);
}

function isValidTransaction(raw: unknown): raw is Transaction {
  if (!raw || typeof raw !== 'object') return false;
  const tx = raw as Record<string, unknown>;
  const validType =
    tx.type === 'INITIAL_BALANCE' ||
    tx.type === 'CREDIT_ADDITION' ||
    tx.type === 'CREDIT_SPENDING';

  return (
    typeof tx.id === 'string' &&
    tx.id.length > 0 &&
    typeof tx.timestamp === 'number' &&
    Number.isFinite(tx.timestamp) &&
    typeof tx.date === 'string' &&
    typeof tx.time === 'string' &&
    typeof tx.description === 'string' &&
    validType &&
    typeof tx.amount === 'number' &&
    Number.isFinite(tx.amount) &&
    tx.amount > 0 &&
    typeof tx.previousBalance === 'number' &&
    typeof tx.updatedBalance === 'number' &&
    tx.status === 'COMPLETED'
  );
}

export function saveWalletState(state: WalletState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function loadWalletState(): WalletState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialWalletState();
      saveWalletState(fresh);
      return fresh;
    }

    const parsed = JSON.parse(raw) as Partial<WalletState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.transactions) ||
      parsed.transactions.length === 0
    ) {
      const fresh = createInitialWalletState();
      saveWalletState(fresh);
      return fresh;
    }

    const validTransactions = parsed.transactions.filter(isValidTransaction);
    if (validTransactions.length === 0) {
      const fresh = createInitialWalletState();
      saveWalletState(fresh);
      return fresh;
    }

    const hasInitial = validTransactions.some((tx) => tx.type === 'INITIAL_BALANCE');
    if (!hasInitial) {
      const fresh = createInitialWalletState();
      saveWalletState(fresh);
      return fresh;
    }

    const profile = createDefaultProfile(parsed.profile);
    const reconciled = reconcileWalletFromTransactions(validTransactions, profile);
    return reconciled;
  } catch {
    const fresh = createInitialWalletState();
    saveWalletState(fresh);
    return fresh;
  }
}

export function parsePositiveCreditAmount(rawInput: string | number): {
  valid: boolean;
  amount: number;
  error?: string;
} {
  const str = typeof rawInput === 'number' ? String(rawInput) : rawInput.trim();
  if (!str) {
    return { valid: false, amount: 0, error: 'Please enter a credit amount.' };
  }
  const parsed = Number(str);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return { valid: false, amount: 0, error: 'Please enter a valid numeric amount.' };
  }
  const rounded = roundCredits(parsed);
  if (rounded <= 0) {
    return { valid: false, amount: 0, error: 'Amount must be greater than zero.' };
  }
  if (rounded > 100000) {
    return { valid: false, amount: 0, error: 'Maximum single transaction limit is 100,000 credits.' };
  }
  return { valid: true, amount: rounded };
}

export function executeAddCredits(
  currentState: WalletState,
  rawAmount: string | number,
  note?: string
): WalletMutationResult {
  const check = parsePositiveCreditAmount(rawAmount);
  if (!check.valid) {
    return { ok: false, error: check.error };
  }

  const amount = check.amount;
  const previousBalance = roundCredits(currentState.currentBalance);
  const updatedBalance = roundCredits(previousBalance + amount);
  const existingIds = new Set(currentState.transactions.map((t) => t.id));
  const now = Date.now();
  const { date, time } = formatDateTime(now);

  const tx: Transaction = {
    id: generateTransactionId(existingIds),
    timestamp: now,
    date,
    time,
    description: note?.trim() ? note.trim() : `Credit Deposit (+${formatCredits(amount)} Credits)`,
    type: 'CREDIT_ADDITION',
    amount,
    previousBalance,
    updatedBalance,
    status: 'COMPLETED',
  };

  const nextState = reconcileWalletFromTransactions(
    [...currentState.transactions, tx],
    currentState.profile
  );
  saveWalletState(nextState);

  return { ok: true, state: nextState, transaction: tx };
}

export function executeSpendCredits(
  currentState: WalletState,
  rawAmount: string | number,
  description: string
): WalletMutationResult {
  const check = parsePositiveCreditAmount(rawAmount);
  if (!check.valid) {
    return { ok: false, error: check.error };
  }

  const trimmedDesc = description.trim();
  if (!trimmedDesc) {
    return { ok: false, error: 'Please enter a description or purpose for this transaction.' };
  }

  const amount = check.amount;
  const previousBalance = roundCredits(currentState.currentBalance);

  if (amount > previousBalance) {
    return {
      ok: false,
      error: `Insufficient balance. Available balance is ${formatCredits(previousBalance)} credits.`,
    };
  }

  const updatedBalance = roundCredits(previousBalance - amount);
  if (updatedBalance < 0) {
    return {
      ok: false,
      error: 'Transaction rejected. Wallet balance cannot become negative.',
    };
  }

  const existingIds = new Set(currentState.transactions.map((t) => t.id));
  const now = Date.now();
  const { date, time } = formatDateTime(now);

  const tx: Transaction = {
    id: generateTransactionId(existingIds),
    timestamp: now,
    date,
    time,
    description: trimmedDesc,
    type: 'CREDIT_SPENDING',
    amount,
    previousBalance,
    updatedBalance,
    status: 'COMPLETED',
  };

  const nextState = reconcileWalletFromTransactions(
    [...currentState.transactions, tx],
    currentState.profile
  );
  saveWalletState(nextState);

  return { ok: true, state: nextState, transaction: tx };
}

export function resetWalletState(currentProfile?: WalletProfile): WalletState {
  const fresh = createInitialWalletState({
    displayName: currentProfile?.displayName || 'Demo User',
    walletId: currentProfile?.walletId,
    createdAt: currentProfile?.createdAt,
  });
  saveWalletState(fresh);
  return fresh;
}

export function updateProfileDisplayName(
  currentState: WalletState,
  newName: string
): WalletMutationResult {
  const trimmed = newName.trim();
  if (!trimmed) {
    return { ok: false, error: 'Display name cannot be empty.' };
  }
  if (trimmed.length > 40) {
    return { ok: false, error: 'Display name must be 40 characters or fewer.' };
  }

  const nextState: WalletState = {
    ...currentState,
    profile: {
      ...currentState.profile,
      displayName: trimmed,
    },
  };
  saveWalletState(nextState);
  return { ok: true, state: nextState };
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filter: TransactionFilter,
  searchQuery: string,
  sort: TransactionSort
): Transaction[] {
  const query = searchQuery.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filter !== 'ALL' && tx.type !== filter) {
      return false;
    }
    if (query) {
      const matchesDesc = tx.description.toLowerCase().includes(query);
      const matchesId = tx.id.toLowerCase().includes(query);
      if (!matchesDesc && !matchesId) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'NEWEST':
        return b.timestamp - a.timestamp;
      case 'OLDEST':
        return a.timestamp - b.timestamp;
      case 'HIGHEST':
        return b.amount - a.amount || b.timestamp - a.timestamp;
      case 'LOWEST':
        return a.amount - b.amount || b.timestamp - a.timestamp;
      default:
        return b.timestamp - a.timestamp;
    }
  });
}
