import type {
  BookingStatus,
  SessionBooking,
  SessionCategory,
  Transaction,
  TransactionFilter,
  TransactionSort,
  WalletMutationResult,
  WalletProfile,
  WalletState,
  WorkshopSession,
} from '../types/wallet';
import { DEFAULT_SESSIONS, getCategoryImage } from '../data/defaultSessions';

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

export function generateBookingId(existingIds?: Set<string>): string {
  let candidate = '';
  let attempts = 0;
  do {
    txSequenceCounter = (txSequenceCounter + 1) % 10000;
    const timePart = Date.now().toString(36).toUpperCase().slice(-4);
    const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    candidate = `BK-${timePart}-${randPart}`;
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
 * guaranteeing Current Balance = Starting Credits + Sum of All Ledger Entries.
 */
export function reconcileWalletFromTransactions(
  transactions: Transaction[],
  profile: WalletProfile,
  sessions: WorkshopSession[],
  bookings: SessionBooking[]
): WalletState {
  const ordered = [...transactions].sort((a, b) => a.timestamp - b.timestamp);

  let initialBalance = 0;
  let totalAdded = 0;
  let totalSpent = 0;

  for (const tx of ordered) {
    if (tx.type === 'INITIAL_BALANCE') {
      initialBalance = roundCredits(initialBalance + tx.amount);
    } else if (tx.type === 'CREDIT_ADDITION' || tx.type === 'SESSION_REFUND') {
      totalAdded = roundCredits(totalAdded + tx.amount);
    } else if (tx.type === 'CREDIT_SPENDING' || tx.type === 'SESSION_BOOKING') {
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
    sessions,
    bookings: [...bookings].sort((a, b) => b.bookedAt - a.bookedAt),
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
  const freshSessions = DEFAULT_SESSIONS.map((s) => ({ ...s, bookingConditions: [...s.bookingConditions] }));
  return reconcileWalletFromTransactions([initialTx], profile, freshSessions, []);
}

function isValidTransaction(raw: unknown): raw is Transaction {
  if (!raw || typeof raw !== 'object') return false;
  const tx = raw as Record<string, unknown>;
  const validType =
    tx.type === 'INITIAL_BALANCE' ||
    tx.type === 'CREDIT_ADDITION' ||
    tx.type === 'CREDIT_SPENDING' ||
    tx.type === 'SESSION_BOOKING' ||
    tx.type === 'SESSION_REFUND';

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

function isValidSession(raw: unknown): raw is WorkshopSession {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    typeof s.title === 'string' &&
    typeof s.instructorName === 'string' &&
    typeof s.creditCost === 'number' &&
    s.creditCost >= 1 &&
    s.creditCost <= 5 &&
    typeof s.availableSeats === 'number' &&
    typeof s.totalSeats === 'number'
  );
}

function isValidBooking(raw: unknown): raw is SessionBooking {
  if (!raw || typeof raw !== 'object') return false;
  const b = raw as Record<string, unknown>;
  return (
    typeof b.id === 'string' &&
    typeof b.sessionId === 'string' &&
    typeof b.sessionTitle === 'string' &&
    typeof b.creditsSpent === 'number' &&
    (b.status === 'UPCOMING' || b.status === 'COMPLETED' || b.status === 'CANCELLED')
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
    if (validTransactions.length === 0 || !validTransactions.some((t) => t.type === 'INITIAL_BALANCE')) {
      const fresh = createInitialWalletState();
      saveWalletState(fresh);
      return fresh;
    }

    const validSessions =
      Array.isArray(parsed.sessions) && parsed.sessions.length > 0
        ? parsed.sessions.filter(isValidSession)
        : DEFAULT_SESSIONS.map((s) => ({ ...s, bookingConditions: [...s.bookingConditions] }));

    const validBookings = Array.isArray(parsed.bookings)
      ? parsed.bookings.filter(isValidBooking)
      : [];

    const profile = createDefaultProfile(parsed.profile);
    const reconciled = reconcileWalletFromTransactions(
      validTransactions,
      profile,
      validSessions.length > 0 ? validSessions : DEFAULT_SESSIONS,
      validBookings
    );
    saveWalletState(reconciled);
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
    currentState.profile,
    currentState.sessions,
    currentState.bookings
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
    currentState.profile,
    currentState.sessions,
    currentState.bookings
  );
  saveWalletState(nextState);

  return { ok: true, state: nextState, transaction: tx };
}

/**
 * Atomically books a workshop session:
 * - Validates session exists, seats available, no duplicate active booking, and sufficient balance
 * - Deducts credits, records SESSION_BOOKING ledger transaction, creates booking record, decrements seats
 */
export function executeBookSession(
  currentState: WalletState,
  sessionId: string
): WalletMutationResult {
  const session = currentState.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return { ok: false, error: 'Selected session could not be found.' };
  }

  if (session.isCompleted) {
    return { ok: false, error: 'This session has already concluded.' };
  }

  if (session.availableSeats <= 0) {
    return { ok: false, error: 'No seats remaining for this session.' };
  }

  const duplicate = currentState.bookings.find(
    (b) =>
      b.sessionId === sessionId &&
      b.userId === currentState.profile.walletId &&
      (b.status === 'UPCOMING' || b.status === 'COMPLETED')
  );

  if (duplicate) {
    return {
      ok: false,
      error: `You already hold an active booking (${duplicate.id}) for "${session.title}".`,
    };
  }

  const cost = roundCredits(session.creditCost);
  if (cost < 1 || cost > 5) {
    return { ok: false, error: 'Invalid session credit cost. Must be between 1 and 5 credits.' };
  }

  const previousBalance = roundCredits(currentState.currentBalance);
  if (previousBalance < cost) {
    return {
      ok: false,
      error: `Insufficient credits. This session requires ${cost} credits, but your wallet has ${formatCredits(previousBalance)}.`,
    };
  }

  const updatedBalance = roundCredits(previousBalance - cost);
  if (updatedBalance < 0) {
    return { ok: false, error: 'Booking rejected. Wallet balance cannot become negative.' };
  }

  const existingTxIds = new Set(currentState.transactions.map((t) => t.id));
  const existingBookingIds = new Set(currentState.bookings.map((b) => b.id));
  const now = Date.now();
  const { date, time } = formatDateTime(now);
  const bookingId = generateBookingId(existingBookingIds);

  const tx: Transaction = {
    id: generateTransactionId(existingTxIds),
    timestamp: now,
    date,
    time,
    description: `Session Booking: ${session.title} (${bookingId})`,
    type: 'SESSION_BOOKING',
    amount: cost,
    previousBalance,
    updatedBalance,
    status: 'COMPLETED',
    bookingId,
    sessionId: session.id,
    sessionTitle: session.title,
  };

  const booking: SessionBooking = {
    id: bookingId,
    sessionId: session.id,
    sessionTitle: session.title,
    category: session.category,
    instructorName: session.instructorName,
    sessionDate: session.date,
    sessionTime: session.time,
    duration: session.duration,
    userId: currentState.profile.walletId,
    userName: currentState.profile.displayName,
    creditsSpent: cost,
    bookedAt: now,
    bookedDate: `${date} · ${time}`,
    status: 'UPCOMING',
    bookingTransactionId: tx.id,
  };

  const nextSessions = currentState.sessions.map((s) =>
    s.id === session.id ? { ...s, availableSeats: Math.max(0, s.availableSeats - 1) } : s
  );

  const nextState = reconcileWalletFromTransactions(
    [...currentState.transactions, tx],
    currentState.profile,
    nextSessions,
    [booking, ...currentState.bookings]
  );
  saveWalletState(nextState);

  return { ok: true, state: nextState, transaction: tx, booking };
}

/**
 * Atomically cancels an eligible UPCOMING booking:
 * - Processes full credit refund into the ledger as SESSION_REFUND
 * - Updates booking status to CANCELLED and restores 1 seat
 */
export function executeCancelBooking(
  currentState: WalletState,
  bookingId: string
): WalletMutationResult {
  const booking = currentState.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.status !== 'UPCOMING') {
    return {
      ok: false,
      error: `Only upcoming bookings can be cancelled (current status: ${booking.status}).`,
    };
  }

  const refundAmount = roundCredits(booking.creditsSpent);
  const previousBalance = roundCredits(currentState.currentBalance);
  const updatedBalance = roundCredits(previousBalance + refundAmount);
  const existingTxIds = new Set(currentState.transactions.map((t) => t.id));
  const now = Date.now();
  const { date, time } = formatDateTime(now);

  const tx: Transaction = {
    id: generateTransactionId(existingTxIds),
    timestamp: now,
    date,
    time,
    description: `Session Refund: ${booking.sessionTitle} (${booking.id})`,
    type: 'SESSION_REFUND',
    amount: refundAmount,
    previousBalance,
    updatedBalance,
    status: 'COMPLETED',
    bookingId: booking.id,
    sessionId: booking.sessionId,
    sessionTitle: booking.sessionTitle,
  };

  const nextBookings = currentState.bookings.map((b) =>
    b.id === booking.id
      ? {
          ...b,
          status: 'CANCELLED' as BookingStatus,
          refundedCredits: refundAmount,
          cancelledAt: now,
          refundTransactionId: tx.id,
        }
      : b
  );

  const nextSessions = currentState.sessions.map((s) =>
    s.id === booking.sessionId
      ? { ...s, availableSeats: Math.min(s.totalSeats, s.availableSeats + 1) }
      : s
  );

  const nextState = reconcileWalletFromTransactions(
    [...currentState.transactions, tx],
    currentState.profile,
    nextSessions,
    nextBookings
  );
  saveWalletState(nextState);

  return { ok: true, state: nextState, transaction: tx };
}

export interface AdminSessionInput {
  id?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  category: SessionCategory;
  date: string;
  time: string;
  duration: string;
  totalSeats: number;
  availableSeats: number;
  creditCost: number;
}

export function executeAdminSaveSession(
  currentState: WalletState,
  input: AdminSessionInput
): WalletMutationResult {
  if (!input.title.trim() || !input.shortDescription.trim() || !input.instructorName.trim()) {
    return { ok: false, error: 'Title, short description, and instructor name are required.' };
  }

  if (!input.date.trim() || !input.time.trim() || !input.duration.trim()) {
    return { ok: false, error: 'Date, time, and duration are required.' };
  }

  const cost = Math.round(input.creditCost);
  if (!Number.isFinite(cost) || cost < 1 || cost > 5) {
    return { ok: false, error: 'Session credit cost must be between 1 and 5 credits.' };
  }

  const totalSeats = Math.round(input.totalSeats);
  const availableSeats = Math.round(input.availableSeats);
  if (totalSeats < 1 || availableSeats < 0 || availableSeats > totalSeats) {
    return {
      ok: false,
      error: 'Available seats must be between 0 and total seats (minimum 1 total seat).',
    };
  }

  const existing = input.id
    ? currentState.sessions.find((s) => s.id === input.id)
    : undefined;

  let nextSessions: WorkshopSession[];
  if (existing) {
    nextSessions = currentState.sessions.map((s) =>
      s.id === existing.id
        ? {
            ...s,
            title: input.title.trim(),
            shortDescription: input.shortDescription.trim(),
            fullDescription: input.fullDescription.trim() || input.shortDescription.trim(),
            instructorName: input.instructorName.trim(),
            instructorRole: input.instructorRole.trim() || s.instructorRole,
            instructorBio: input.instructorBio.trim() || s.instructorBio,
            category: input.category,
            date: input.date.trim(),
            time: input.time.trim(),
            duration: input.duration.trim(),
            totalSeats,
            availableSeats,
            creditCost: cost,
            imageUrl:
              s.category !== input.category ? getCategoryImage(input.category) : s.imageUrl,
          }
        : s
    );
  } else {
    const newId = `SES-${input.category.slice(0, 3).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`;
    const created: WorkshopSession = {
      id: newId,
      title: input.title.trim(),
      shortDescription: input.shortDescription.trim(),
      fullDescription: input.fullDescription.trim() || input.shortDescription.trim(),
      instructorName: input.instructorName.trim(),
      instructorRole: input.instructorRole.trim() || 'Guest Instructor',
      instructorBio:
        input.instructorBio.trim() || 'Experienced practitioner leading hands-on workshops.',
      category: input.category,
      date: input.date.trim(),
      time: input.time.trim(),
      duration: input.duration.trim(),
      totalSeats,
      availableSeats,
      creditCost: cost,
      imageUrl: getCategoryImage(input.category),
      bookingConditions: [
        'One active seat per wallet account.',
        'Credits are deducted atomically upon confirmation.',
        'Full credit refund available prior to session start.',
      ],
      cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
    };
    nextSessions = [created, ...currentState.sessions];
  }

  const nextState = reconcileWalletFromTransactions(
    currentState.transactions,
    currentState.profile,
    nextSessions,
    currentState.bookings
  );
  saveWalletState(nextState);
  return { ok: true, state: nextState };
}

export function executeAdminMarkBookingCompleted(
  currentState: WalletState,
  bookingId: string
): WalletMutationResult {
  const booking = currentState.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }
  if (booking.status !== 'UPCOMING') {
    return { ok: false, error: 'Only upcoming bookings can be marked as completed.' };
  }

  const nextBookings = currentState.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'COMPLETED' as BookingStatus } : b
  );

  const nextState = reconcileWalletFromTransactions(
    currentState.transactions,
    currentState.profile,
    currentState.sessions,
    nextBookings
  );
  saveWalletState(nextState);
  return { ok: true, state: nextState };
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

  const nextBookings = currentState.bookings.map((b) =>
    b.userId === currentState.profile.walletId ? { ...b, userName: trimmed } : b
  );

  const nextState: WalletState = {
    ...currentState,
    bookings: nextBookings,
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
    if (filter === 'CREDIT_ADDITION') {
      if (tx.type !== 'CREDIT_ADDITION' && tx.type !== 'SESSION_REFUND') return false;
    } else if (filter === 'CREDIT_SPENDING') {
      if (tx.type !== 'CREDIT_SPENDING' && tx.type !== 'SESSION_BOOKING') return false;
    } else if (filter === 'SESSIONS') {
      if (tx.type !== 'SESSION_BOOKING' && tx.type !== 'SESSION_REFUND') return false;
    }

    if (query) {
      const matchesDesc = tx.description.toLowerCase().includes(query);
      const matchesId = tx.id.toLowerCase().includes(query);
      const matchesBooking = tx.bookingId?.toLowerCase().includes(query) ?? false;
      if (!matchesDesc && !matchesId && !matchesBooking) {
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
