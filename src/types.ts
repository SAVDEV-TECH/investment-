export interface InvestmentPackage {
  id: string;
  slug: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  estMonthlyRateMin: number;
  estMonthlyRateMax: number;
  payoutFrequency: string;
  badge?: string;
  description?: string;
  features?: string[];
  sortOrder: number;
  active: boolean;
}

export interface InvestorProfile {
  ownerId: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  createdAt: string;
  updatedAt: string;
}

export interface KycRecord {
  ownerId: string;
  fullName: string;
  email: string;
  idType: string;
  idNumber: string;
  country: string;
  dateOfBirth: string;
  status: 'Unverified' | 'Pending' | 'Verified' | 'Rejected';
  reviewNote: string;
  submittedAt: string;
  updatedAt: string;
}

export interface Wallet {
  ownerId: string;
  ownerName?: string;
  ownerEmail?: string;
  availableBalance: number;
  totalInvested: number;
  profitSummary: number;
  referralBonusTotal: number;
  referralCount: number;
  withdrawalCount: number;
  referralCode: string;
  referredByUid: string;
  referredByCode: string;
  referralBonusPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DepositRecord {
  id: string;
  ownerId: string;
  investorName?: string;
  investorEmail?: string;
  reference: string;
  amount: number;
  paymentMethod: string;
  senderBank: string;
  senderName: string;
  paymentReference: string;
  status: 'Pending' | 'Approved' | 'Declined';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveInvestment {
  id: string;
  ownerId: string;
  investorName?: string;
  investorEmail?: string;
  packageId: string;
  packageName: string;
  amount: number;
  estMonthlyRate: number;
  accruedReturn: number;
  durationDays: number;
  cyclesPaid: number;
  totalCycles: number;
  status: 'Active' | 'Completed';
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRecord {
  id: string;
  ownerId: string;
  reference: string;
  type: 'deposit' | 'investment' | 'profit_payout' | 'referral_bonus' | 'withdrawal';
  amount: number;
  status: 'Completed' | 'Processing' | 'Pending' | 'Declined';
  description: string;
  createdAt: string;
}

export interface WithdrawalRecord {
  id: string;
  ownerId: string;
  investorName?: string;
  investorEmail?: string;
  reference: string;
  amount: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  status: 'Processing' | 'Completed' | 'Pending' | 'Declined';
  adminNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReferralRecord {
  id: string;
  referrerId: string;
  referredUserId: string;
  referredLabel: string;
  referralCodeUsed: string;
  bonusRate: number;
  bonusAmount: number;
  status: 'Pending Investment' | 'Paid';
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  ownerId: string;
  title: string;
  message: string;
  category: string;
  read: boolean;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  ownerId: string;
  investorName?: string;
  investorEmail?: string;
  ticketRef: string;
  category: string;
  subject: string;
  message: string;
  status: 'Open' | 'Answered' | 'Resolved';
  adminReply: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketTickerItem {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  currency: 'USD' | 'NGN';
}

export interface AdminInvestorRow {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  availableBalance: number;
  totalInvested: number;
  profitSummary: number;
  referralBonusTotal: number;
  referralCount: number;
  referralCode: string;
  referredByCode: string;
  kycStatus: 'Unverified' | 'Pending' | 'Verified' | 'Rejected';
  createdAt: string;
}

export interface AdminOverviewData {
  summary: {
    totalInvestors: number;
    totalAvailableBalances: number;
    totalActiveInvested: number;
    totalProfitsDistributed: number;
    totalReferralBonuses: number;
    pendingDepositsCount: number;
    pendingDepositsAmount: number;
    pendingWithdrawalsCount: number;
    pendingWithdrawalsAmount: number;
    pendingKycCount: number;
    openTicketsCount: number;
  };
  investors: AdminInvestorRow[];
  deposits: DepositRecord[];
  investments: ActiveInvestment[];
  withdrawals: WithdrawalRecord[];
  kycSubmissions: (KycRecord & { uid: string })[];
  referrals: ReferralRecord[];
  supportTickets: SupportTicketRecord[];
  packages: InvestmentPackage[];
}

export type AppView = 'landing' | 'packages' | 'about' | 'dashboard' | 'admin';
export type DashboardTab =
  | 'overview'
  | 'packages'
  | 'referrals'
  | 'transactions'
  | 'withdraw'
  | 'kyc'
  | 'support'
  | 'profile';

export const NIGERIAN_BANKS = [
  'Access Bank',
  'First Bank of Nigeria',
  'Guaranty Trust Bank (GTBank)',
  'United Bank for Africa (UBA)',
  'Zenith Bank',
  'Fidelity Bank',
  'First City Monument Bank (FCMB)',
  'Stanbic IBTC Bank',
  'Sterling Bank',
  'Union Bank of Nigeria',
  'Wema Bank',
  'Kuda Microfinance Bank',
  'OPay Digital Services',
  'PalmPay',
  'Moniepoint MFB',
  'Other International / Local Bank',
];

export const KYC_ID_TYPES = [
  'National ID (NIN)',
  'International Passport',
  "Driver's License",
  "Voter's Card",
];

export function formatNaira(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₦${safe.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNairaCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₦${Math.round(safe).toLocaleString('en-NG')}`;
}
