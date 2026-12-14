export type TransactionType =
  | 'INITIAL_BALANCE'
  | 'CREDIT_ADDITION'
  | 'CREDIT_SPENDING'
  | 'SESSION_BOOKING'
  | 'SESSION_REFUND';

export type TransactionStatus = 'COMPLETED';

export type TransactionFilter =
  | 'ALL'
  | 'CREDIT_ADDITION'
  | 'CREDIT_SPENDING'
  | 'SESSIONS';

export type TransactionSort = 'NEWEST' | 'OLDEST' | 'HIGHEST' | 'LOWEST';

export type SessionCategory =
  | 'Technology'
  | 'Finance'
  | 'Entrepreneurship'
  | 'Design & Creativity'
  | 'Marketing'
  | 'Personal Development';

export type BookingStatus = 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export interface WorkshopSession {
  id: string;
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
  imageUrl: string;
  bookingConditions: string[];
  cancellationPolicy: string;
  isCompleted?: boolean;
}

export interface SessionBooking {
  id: string;
  sessionId: string;
  sessionTitle: string;
  category: SessionCategory;
  instructorName: string;
  sessionDate: string;
  sessionTime: string;
  duration: string;
  userId: string;
  userName: string;
  creditsSpent: number;
  bookedAt: number;
  bookedDate: string;
  status: BookingStatus;
  refundedCredits?: number;
  cancelledAt?: number;
  bookingTransactionId: string;
  refundTransactionId?: string;
}

export interface Transaction {
  id: string;
  timestamp: number;
  date: string;
  time: string;
  description: string;
  type: TransactionType;
  amount: number;
  previousBalance: number;
  updatedBalance: number;
  status: TransactionStatus;
  bookingId?: string;
  sessionId?: string;
  sessionTitle?: string;
}

export interface WalletProfile {
  displayName: string;
  walletId: string;
  createdAt: string;
  rollNumber: string;
}

export interface WalletState {
  initialBalance: number;
  currentBalance: number;
  totalAdded: number;
  totalSpent: number;
  transactions: Transaction[];
  sessions: WorkshopSession[];
  bookings: SessionBooking[];
  profile: WalletProfile;
}

export interface WalletMutationResult {
  ok: boolean;
  error?: string;
  state?: WalletState;
  transaction?: Transaction;
  booking?: SessionBooking;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
