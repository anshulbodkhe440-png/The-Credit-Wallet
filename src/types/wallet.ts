export type TransactionType = 'INITIAL_BALANCE' | 'CREDIT_ADDITION' | 'CREDIT_SPENDING';

export type TransactionStatus = 'COMPLETED';

export type TransactionFilter = 'ALL' | 'CREDIT_ADDITION' | 'CREDIT_SPENDING';

export type TransactionSort = 'NEWEST' | 'OLDEST' | 'HIGHEST' | 'LOWEST';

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
  profile: WalletProfile;
}

export interface WalletMutationResult {
  ok: boolean;
  error?: string;
  state?: WalletState;
  transaction?: Transaction;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
