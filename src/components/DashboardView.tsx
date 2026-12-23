import React from 'react';
import { User } from 'firebase/auth';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  History,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LogIn,
  Plus,
  Search,
  Send,
  Share2,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  Wallet as WalletIcon,
} from 'lucide-react';
import {
  ActiveInvestment,
  DashboardTab,
  DepositRecord,
  InvestmentPackage,
  InvestorProfile,
  KYC_ID_TYPES,
  KycRecord,
  NIGERIAN_BANKS,
  ReferralRecord,
  SupportTicketRecord,
  TransactionRecord,
  Wallet,
  WithdrawalRecord,
  formatNaira,
  formatNairaCompact,
} from '../types';

interface DashboardViewProps {
  user: User | null;
  wallet: Wallet | null;
  profile: InvestorProfile | null;
  kyc: KycRecord | null;
  packages: InvestmentPackage[];
  deposits: DepositRecord[];
  investments: ActiveInvestment[];
  transactions: TransactionRecord[];
  withdrawals: WithdrawalRecord[];
  referrals: ReferralRecord[];
  supportTickets: SupportTicketRecord[];
  activeTab: DashboardTab;
  pendingRefCode: string;
  onChangeTab: (tab: DashboardTab) => void;
  onSignIn: () => void;
  signingIn: boolean;
  onOpenDeposit: () => void;
  onSelectPackage: (pkg: InvestmentPackage) => void;
  onSubmitWithdrawal: (payload: {
    amount: number;
    bankName: string;
    accountName: string;
    accountNumber: string;
  }) => Promise<void>;
  onApplyReferralCode: (code: string) => Promise<void>;
  onSubmitKyc: (payload: {
    fullName: string;
    idType: string;
    idNumber: string;
    country: string;
    dateOfBirth: string;
  }) => Promise<void>;
  onSubmitSupportTicket: (payload: {
    category: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  onSaveProfile: (data: {
    fullName: string;
    phone: string;
    country: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
  }) => Promise<void>;
}

const TABS: { id: DashboardTab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'packages', label: 'Packages', icon: Layers },
  { id: 'referrals', label: 'Referrals', icon: Gift },
  { id: 'transactions', label: 'Ledger', icon: History },
  { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
  { id: 'kyc', label: 'KYC Verify', icon: ShieldCheck },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'profile', label: 'Profile & Bank', icon: UserCheck },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  wallet,
  profile,
  kyc,
  packages,
  deposits,
  investments,
  transactions,
  withdrawals,
  referrals,
  supportTickets,
  activeTab,
  pendingRefCode,
  onChangeTab,
  onSignIn,
  signingIn,
  onOpenDeposit,
  onSelectPackage,
  onSubmitWithdrawal,
  onApplyReferralCode,
  onSubmitKyc,
  onSubmitSupportTicket,
  onSaveProfile,
}) => {
  const [copiedKey, setCopiedKey] = React.useState<'code' | 'link' | null>(null);

  // Referral apply state
  const [refInput, setRefInput] = React.useState(pendingRefCode || '');
  const [refBusy, setRefBusy] = React.useState(false);
  const [refError, setRefError] = React.useState('');

  // Transaction filter state
  const [txFilter, setTxFilter] = React.useState<string>('all');
  const [txSearch, setTxSearch] = React.useState('');

  // Withdrawal form state
  const [wAmount, setWAmount] = React.useState('');
  const [wBank, setWBank] = React.useState(profile?.bankName || NIGERIAN_BANKS[0]);
  const [wAccName, setWAccName] = React.useState(profile?.accountName || '');
  const [wAccNum, setWAccNum] = React.useState(profile?.accountNumber || '');
  const [wBusy, setWBusy] = React.useState(false);
  const [wError, setWError] = React.useState('');

  // KYC form state
  const [kycName, setKycName] = React.useState(profile?.fullName || user?.displayName || '');
  const [kycType, setKycType] = React.useState(KYC_ID_TYPES[0]);
  const [kycNumber, setKycNumber] = React.useState('');
  const [kycCountry, setKycCountry] = React.useState(profile?.country || 'Nigeria');
  const [kycDob, setKycDob] = React.useState('');
  const [kycBusy, setKycBusy] = React.useState(false);
  const [kycError, setKycError] = React.useState('');

  // Support form state
  const [supCategory, setSupCategory] = React.useState('Deposits & Funding');
  const [supSubject, setSupSubject] = React.useState('');
  const [supMessage, setSupMessage] = React.useState('');
  const [supBusy, setSupBusy] = React.useState(false);
  const [supError, setSupError] = React.useState('');

  // Profile form state
  const [pFullName, setPFullName] = React.useState(profile?.fullName || user?.displayName || '');
  const [pPhone, setPPhone] = React.useState(profile?.phone || '');
  const [pCountry, setPCountry] = React.useState(profile?.country || 'Nigeria');
  const [pBank, setPBank] = React.useState(profile?.bankName || NIGERIAN_BANKS[0]);
  const [pAccName, setPAccName] = React.useState(profile?.accountName || '');
  const [pAccNum, setPAccNum] = React.useState(profile?.accountNumber || '');
  const [pBusy, setPBusy] = React.useState(false);
  const [pError, setPError] = React.useState('');
  const [pSaved, setPSaved] = React.useState(false);

  React.useEffect(() => {
    if (pendingRefCode && !refInput) {
      setRefInput(pendingRefCode);
    }
  }, [pendingRefCode, refInput]);

  React.useEffect(() => {
    if (profile) {
      setWBank(profile.bankName || NIGERIAN_BANKS[0]);
      setWAccName(profile.accountName || '');
      setWAccNum(profile.accountNumber || '');

      setPFullName(profile.fullName || user?.displayName || '');
      setPPhone(profile.phone || '');
      setPCountry(profile.country || 'Nigeria');
      setPBank(profile.bankName || NIGERIAN_BANKS[0]);
      setPAccName(profile.accountName || '');
      setPAccNum(profile.accountNumber || '');

      setKycName((prev) => prev || profile.fullName || user?.displayName || '');
      setKycCountry(profile.country || 'Nigeria');
    } else if (user?.displayName) {
      setPFullName((prev) => prev || user.displayName || '');
      setKycName((prev) => prev || user.displayName || '');
    }
  }, [profile, user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl border border-emerald-800/70 bg-gradient-to-b from-[#0e221a] to-[#081510] p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4af37]/40 bg-[#d4af37]/10 text-[#f3d77c]">
            <WalletIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">
            Access Your Vantex Investor Portal
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-300">
            Sign in with Google to fund your wallet, activate investment packages, verify your KYC
            status, track 5% referral rewards, and request direct bank withdrawals.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="gold-button mt-7 inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-lg shadow-[#d4af37]/15 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>

          <div className="mt-10 grid gap-3 text-left sm:grid-cols-3">
            {[
              { label: 'Available Balance', val: '₦0.00', sub: 'Treasury-verified Naira wallet' },
              { label: 'Total Investment', val: '₦0.00', sub: 'Active portfolio allocations' },
              { label: 'Referral Bonus', val: '5% Rate', sub: 'Personal VTX invite code' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-emerald-900/70 bg-[#07130e] p-4"
              >
                <p className="text-xs font-medium text-emerald-400">{item.label}</p>
                <p className="font-mono-num mt-1 text-lg font-bold text-white">{item.val}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const kycStatus = kyc?.status || 'Unverified';
  const pendingDeposits = deposits.filter((d) => d.status === 'Pending');
  const referralLink = wallet?.referralCode
    ? `${window.location.origin}/?ref=${wallet.referralCode}`
    : '';

  const copyText = async (text: string, key: 'code' | 'link') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const chartData = React.useMemo(() => {
    const sorted = [...transactions]
      .filter((t) => t.status === 'Completed')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    let runningEquity = 0;
    const pts: { label: string; equity: number }[] = [{ label: 'Open', equity: 0 }];
    for (const t of sorted) {
      if (t.type === 'deposit' || t.type === 'profit_payout' || t.type === 'referral_bonus') {
        runningEquity += t.amount;
      } else if (t.type === 'withdrawal') {
        runningEquity = Math.max(0, runningEquity - t.amount);
      }
      pts.push({
        label: new Date(t.createdAt).toLocaleDateString('en-NG', {
          month: 'short',
          day: 'numeric',
        }),
        equity: runningEquity,
      });
    }
    if (pts.length === 1) {
      pts.push({
        label: 'Now',
        equity: (wallet?.availableBalance || 0) + (wallet?.totalInvested || 0),
      });
    }
    return pts;
  }, [transactions, wallet]);

  const filteredTransactions = React.useMemo(() => {
    return transactions.filter((tx) => {
      if (txFilter !== 'all' && tx.type !== txFilter) return false;
      if (txSearch.trim()) {
        const q = txSearch.toLowerCase();
        return (
          tx.reference.toLowerCase().includes(q) ||
          tx.description.toLowerCase().includes(q) ||
          tx.type.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, txFilter, txSearch]);

  const handleWithdrawalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWError('');
    const numAmount = Math.round(Number(wAmount));
    if (!Number.isFinite(numAmount) || numAmount < 5000) {
      setWError('Minimum withdrawal amount is ₦5,000.');
      return;
    }
    if (numAmount > (wallet?.availableBalance || 0)) {
      setWError('Withdrawal amount exceeds your available balance.');
      return;
    }
    if (!/^[0-9]{10,16}$/.test(wAccNum.trim())) {
      setWError('Please enter a valid 10-digit bank account number.');
      return;
    }
    setWBusy(true);
    try {
      await onSubmitWithdrawal({
        amount: numAmount,
        bankName: wBank.trim(),
        accountName: wAccName.trim(),
        accountNumber: wAccNum.trim(),
      });
      setWAmount('');
    } catch (err) {
      setWError(err instanceof Error ? err.message : 'Withdrawal submission failed.');
    } finally {
      setWBusy(false);
    }
  };

  const handleApplyRef = async (e: React.FormEvent) => {
    e.preventDefault();
    setRefError('');
    setRefBusy(true);
    try {
      await onApplyReferralCode(refInput.trim().toUpperCase());
      setRefInput('');
    } catch (err) {
      setRefError(err instanceof Error ? err.message : 'Unable to apply code.');
    } finally {
      setRefBusy(false);
    }
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setKycError('');
    setKycBusy(true);
    try {
      await onSubmitKyc({
        fullName: kycName.trim(),
        idType: kycType,
        idNumber: kycNumber.trim(),
        country: kycCountry.trim() || 'Nigeria',
        dateOfBirth: kycDob,
      });
      setKycNumber('');
    } catch (err) {
      setKycError(err instanceof Error ? err.message : 'Unable to submit KYC.');
    } finally {
      setKycBusy(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSupError('');
    setSupBusy(true);
    try {
      await onSubmitSupportTicket({
        category: supCategory,
        subject: supSubject.trim(),
        message: supMessage.trim(),
      });
      setSupSubject('');
      setSupMessage('');
    } catch (err) {
      setSupError(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setSupBusy(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPError('');
    setPSaved(false);
    if (!pFullName.trim()) {
      setPError('Full name is required.');
      return;
    }
    if (pAccNum.trim() && !/^[0-9]{10,16}$/.test(pAccNum.trim())) {
      setPError('Bank account number must be 10–16 digits.');
      return;
    }
    setPBusy(true);
    try {
      await onSaveProfile({
        fullName: pFullName.trim(),
        phone: pPhone.trim(),
        country: pCountry.trim() || 'Nigeria',
        bankName: pBank.trim(),
        accountName: pAccName.trim(),
        accountNumber: pAccNum.trim(),
      });
      setPSaved(true);
      setTimeout(() => setPSaved(false), 3000);
    } catch (err) {
      setPError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setPBusy(false);
    }
  };

  const bankMissing = !profile?.accountNumber;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-emerald-900/80 bg-gradient-to-r from-[#0e221a] to-[#081510] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
              Vantex Investor Portal
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                kycStatus === 'Verified'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : kycStatus === 'Pending'
                    ? 'bg-amber-500/15 text-amber-300'
                    : kycStatus === 'Rejected'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-slate-800 text-slate-300'
              }`}
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              KYC: {kycStatus}
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold text-white">
            Welcome back, {profile?.fullName || user.displayName || 'Investor'}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {user.email} · Referral Code:{' '}
            <span className="font-mono-num font-bold text-[#f3d77c]">
              {wallet?.referralCode || '...'}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Plus className="h-4 w-4" />
            Fund Wallet
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('packages')}
            className="gold-button inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-lg shadow-[#d4af37]/15"
          >
            <Layers className="h-4 w-4" />
            Invest Now
          </button>
        </div>
      </div>

      {bankMissing && activeTab !== 'profile' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4af37]/40 bg-[#d4af37]/10 px-4 py-3 text-xs text-[#f7e49e]">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 shrink-0 text-[#d4af37]" />
            <span>
              Complete your Investor Profile & Bank Account Details for seamless bank payouts.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onChangeTab('profile')}
            className="rounded-lg bg-[#d4af37] px-3 py-1.5 font-bold text-[#06110d]"
          >
            Complete Profile
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'border-[#d4af37]/60 bg-[#d4af37]/15 text-[#f3d77c]'
                  : 'border-emerald-900/70 bg-[#0b1b15] text-slate-300 hover:border-emerald-700 hover:text-white'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-400">Available Balance</p>
                <WalletIcon className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="font-mono-num mt-3 text-2xl font-extrabold text-white">
                {formatNaira(wallet?.availableBalance || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {pendingDeposits.length > 0
                  ? `${pendingDeposits.length} deposit pending verification`
                  : 'Ready to invest or withdraw'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-400">Total Investment</p>
                <Layers className="h-4 w-4 text-[#d4af37]" />
              </div>
              <p className="font-mono-num mt-3 text-2xl font-extrabold text-white">
                {formatNaira(wallet?.totalInvested || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {investments.filter((i) => i.status === 'Active').length} active package(s)
              </p>
            </div>

            <div className="rounded-2xl border border-[#d4af37]/35 bg-[#0b1b15] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#f3d77c]">Profit & Bonus Summary</p>
                <TrendingUp className="h-4 w-4 text-[#f3d77c]" />
              </div>
              <p className="font-mono-num mt-3 text-2xl font-extrabold text-[#f3d77c]">
                {formatNaira(wallet?.profitSummary || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Includes {formatNairaCompact(wallet?.referralBonusTotal || 0)} referral bonuses
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-400">Withdrawal Requests</p>
                <ArrowUpRight className="h-4 w-4 text-slate-300" />
              </div>
              <p className="font-mono-num mt-3 text-2xl font-extrabold text-white">
                {wallet?.withdrawalCount || 0}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Tracked settlement requests</p>
            </div>
          </div>

          {pendingDeposits.length > 0 && (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-950/20 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Clock className="h-4 w-4" />
                Pending Treasury Verification ({pendingDeposits.length})
              </div>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {pendingDeposits.map((dep) => (
                  <div
                    key={dep.id}
                    className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-[#07130e] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-mono-num font-bold text-white">
                        {formatNaira(dep.amount)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {dep.senderBank} · Ref: {dep.paymentReference}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Portfolio Equity Chart */}
            <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">Portfolio Equity Curve</h3>
                  <p className="text-xs text-slate-400">
                    Verified deposits, trading distributions, referral bonuses & payouts
                  </p>
                </div>
                <span className="font-mono-num rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                  Total:{' '}
                  {formatNairaCompact(
                    (wallet?.availableBalance || 0) + (wallet?.totalInvested || 0)
                  )}
                </span>
              </div>

              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="dashEq" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#133326" />
                    <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
                    <YAxis
                      stroke="#64748b"
                      fontSize={11}
                      tickFormatter={(v) => `₦${Math.round(v / 1000)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#07130e',
                        borderColor: '#1b4332',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      formatter={(val: number) => [formatNaira(val), 'Portfolio Value']}
                    />
                    <Area
                      type="monotone"
                      dataKey="equity"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#dashEq)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Active Investments */}
            <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Active Investments</h3>
                <button
                  type="button"
                  onClick={() => onChangeTab('packages')}
                  className="text-xs font-semibold text-[#f3d77c] hover:underline"
                >
                  + New Package
                </button>
              </div>

              {investments.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-emerald-900 bg-[#07130e] p-6 text-center">
                  <p className="text-sm font-semibold text-white">No active packages yet</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Fund your wallet and activate an investment tier starting at ₦15,000.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={onOpenDeposit}
                      className="rounded-xl border border-emerald-700 px-3.5 py-2 text-xs font-semibold text-emerald-300"
                    >
                      Fund Wallet
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeTab('packages')}
                      className="gold-button rounded-xl px-3.5 py-2 text-xs font-bold"
                    >
                      Browse Packages
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                  {investments.map((inv) => {
                    const pct = Math.min(
                      100,
                      Math.round((inv.cyclesPaid / Math.max(1, inv.totalCycles)) * 100)
                    );
                    return (
                      <div
                        key={inv.id}
                        className="rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-white">{inv.packageName}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              inv.status === 'Active'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-[#d4af37]/15 text-[#f3d77c]'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                        <div className="mt-2 flex items-baseline justify-between text-xs">
                          <span className="font-mono-num font-bold text-white">
                            {formatNairaCompact(inv.amount)}
                          </span>
                          <span className="font-mono-num text-emerald-400">
                            +{formatNairaCompact(inv.accruedReturn)} distributed
                          </span>
                        </div>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-emerald-950">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#d4af37]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            Cycle {inv.cyclesPaid}/{inv.totalCycles} (~{inv.estMonthlyRate}%/mo)
                          </span>
                          <span className="text-emerald-400/90">
                            {inv.status === 'Active' ? 'Managed by Desk' : 'Matured'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Weekly Withdrawal Schedule Card */}
          <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-[#d4af37]/15 p-2 text-[#f3d77c]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Weekly Withdrawal Schedule</h3>
                  <p className="text-xs text-slate-400">
                    4 weekly settlement windows per month · Variable trading returns credited to
                    your Available Balance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChangeTab('withdraw')}
                className="rounded-xl border border-[#d4af37]/45 bg-[#d4af37]/10 px-3.5 py-2 text-xs font-bold text-[#f3d77c] hover:bg-[#d4af37]/20"
              >
                Request Weekly Withdrawal
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((wk) => {
                const currentWeek = Math.min(4, Math.ceil(new Date().getDate() / 7));
                const isCurrent = wk === currentWeek;
                const isPast = wk < currentWeek;
                return (
                  <div
                    key={wk}
                    className={`rounded-xl border p-3.5 ${
                      isCurrent
                        ? 'border-[#d4af37]/60 bg-[#d4af37]/10'
                        : 'border-emerald-900/70 bg-[#07130e]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-xs font-bold text-white">
                        Week {wk} Window
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isCurrent
                            ? 'bg-[#d4af37] text-[#06110d]'
                            : isPast
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isCurrent ? 'Current' : isPast ? 'Settled' : 'Upcoming'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {wk === 4
                        ? 'Monthly closing distribution & matured principal release'
                        : 'Weekly variable return settlement & bank payout window'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PACKAGES TAB */}
      {activeTab === 'packages' && (
        <div className="mt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-white">Available Investment Packages</h2>
              <p className="text-xs text-slate-400">
                Available balance:{' '}
                <strong className="font-mono-num text-emerald-400">
                  {formatNaira(wallet?.availableBalance || 0)}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDeposit}
              className="rounded-xl border border-emerald-700 bg-emerald-950/60 px-4 py-2 text-xs font-bold text-emerald-300"
            >
              + Fund Wallet
            </button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white">{pkg.name}</h3>
                    {pkg.badge && (
                      <span className="rounded-full bg-[#d4af37]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#f3d77c]">
                        {pkg.badge}
                      </span>
                    )}
                  </div>
                  <p className="font-mono-num mt-3 text-2xl font-extrabold text-white">
                    {formatNairaCompact(pkg.minAmount)}
                  </p>
                  <p className="text-xs text-slate-400">
                    Up to {formatNairaCompact(pkg.maxAmount)} · {pkg.durationDays} days · Target{' '}
                    {pkg.estMonthlyRateMin}%–{pkg.estMonthlyRateMax}%/mo
                  </p>
                  <ul className="mt-4 space-y-2">
                    {(pkg.features || []).map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg)}
                  className="gold-button mt-5 w-full rounded-xl py-2.5 text-sm font-bold"
                >
                  Activate {pkg.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REFERRALS TAB */}
      {activeTab === 'referrals' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#d4af37]/35 bg-[#0b1b15] p-5">
              <p className="text-xs font-semibold text-[#f3d77c]">Total Referral Bonus</p>
              <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
                {formatNaira(wallet?.referralBonusTotal || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Credited automatically on activation</p>
            </div>
            <div className="rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-5">
              <p className="text-xs font-semibold text-emerald-400">Invited Investors</p>
              <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
                {wallet?.referralCount || referrals.length}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">Users linked with your VTX code</p>
            </div>
            <div className="rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-5">
              <p className="text-xs font-semibold text-emerald-400">Commission Rate</p>
              <p className="font-mono-num mt-2 text-2xl font-extrabold text-emerald-400">5.0%</p>
              <p className="mt-1 text-[11px] text-slate-400">On each referral&apos;s first package</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-[#f3d77c]">
                <Share2 className="h-5 w-5" />
                <h3 className="text-base font-bold text-white">Your Referral Code & Share Link</h3>
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Share this link or code with new investors. When they sign in and activate their
                first package, you earn 5% straight into your Available Balance.
              </p>

              <div className="mt-5 space-y-3">
                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Referral Code
                  </label>
                  <div className="mt-1 flex gap-2">
                    <div className="font-mono-num flex-1 rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm font-bold text-[#f3d77c]">
                      {wallet?.referralCode || 'Loading...'}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(wallet?.referralCode || '', 'code')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-950 px-4 text-xs font-bold text-white hover:border-[#d4af37]"
                    >
                      {copiedKey === 'code' ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Shareable Invite URL
                  </label>
                  <div className="mt-1 flex gap-2">
                    <div className="flex-1 truncate rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-xs text-slate-200">
                      {referralLink || 'Loading...'}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(referralLink, 'link')}
                      className="gold-button inline-flex items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
                    >
                      {copiedKey === 'link' ? (
                        <>
                          <Check className="h-4 w-4" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" /> Copy Link
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-5">
              <div className="flex items-center gap-2 text-emerald-400">
                <Users className="h-5 w-5" />
                <h3 className="text-base font-bold text-white">Were You Referred?</h3>
              </div>

              {wallet?.referredByCode ? (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <p className="text-xs font-semibold text-emerald-300">Referrer Linked</p>
                  <p className="font-mono-num mt-1 text-lg font-bold text-white">
                    {wallet.referredByCode}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    {wallet.referralBonusPaid
                      ? '5% referral bonus has been credited to your referrer.'
                      : 'Your referrer will receive a 5% bonus once you activate your first package.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleApplyRef} className="mt-4 space-y-3">
                  <p className="text-xs text-slate-400">
                    Enter the referral code of the investor who invited you (format:{' '}
                    <span className="font-mono-num text-slate-200">VTX-XXXXXX</span>).
                  </p>
                  <input
                    type="text"
                    value={refInput}
                    onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                    placeholder="VTX-XXXXXX"
                    maxLength={16}
                    className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm font-semibold text-white uppercase outline-none focus:border-[#d4af37]"
                    required
                  />
                  {refError && (
                    <p className="flex items-center gap-1.5 text-xs text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {refError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={refBusy || !refInput.trim()}
                    className="gold-button w-full rounded-xl py-2.5 text-sm font-bold disabled:opacity-50"
                  >
                    {refBusy ? 'Linking...' : 'Apply Referral Code'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
            <h3 className="text-base font-bold text-white">Referred Investors & Bonus History</h3>
            {referrals.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-emerald-900 bg-[#07130e] p-6 text-center text-xs text-slate-400">
                No referred investors yet. Share your link above to start earning 5% referral
                bonuses.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-emerald-900/70 text-slate-400">
                      <th className="pb-3 font-semibold">Investor</th>
                      <th className="pb-3 font-semibold">Date Joined</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 text-right font-semibold">Bonus Earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-900/40">
                    {referrals.map((r) => (
                      <tr key={r.id}>
                        <td className="py-3 font-medium text-white">{r.referredLabel}</td>
                        <td className="py-3 text-slate-400">
                          {new Date(r.createdAt).toLocaleDateString('en-NG')}
                        </td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              r.status === 'Paid'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="font-mono-num py-3 text-right font-bold text-[#f3d77c]">
                          {formatNaira(r.bonusAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TRANSACTIONS / LEDGER TAB */}
      {activeTab === 'transactions' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-white">Transaction Ledger</h2>
              <p className="text-xs text-slate-400">
                Complete audit trail of wallet funding, investments, cycle distributions, referral
                bonuses, and bank withdrawals.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={txSearch}
                  onChange={(e) => setTxSearch(e.target.value)}
                  placeholder="Search reference..."
                  className="rounded-xl border border-emerald-800 bg-[#07130e] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-[#d4af37]"
                />
              </div>
              <select
                value={txFilter}
                onChange={(e) => setTxFilter(e.target.value)}
                className="rounded-xl border border-emerald-800 bg-[#07130e] px-3 py-2 text-xs text-white outline-none focus:border-[#d4af37]"
              >
                <option value="all">All Types</option>
                <option value="deposit">Deposits</option>
                <option value="investment">Investments</option>
                <option value="profit_payout">Profit Payouts</option>
                <option value="referral_bonus">Referral Bonuses</option>
                <option value="withdrawal">Withdrawals</option>
              </select>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-emerald-900 bg-[#07130e] p-10 text-center">
              <p className="text-sm font-semibold text-white">No transactions recorded yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Submit a funding request or activate an investment package to view ledger records.
              </p>
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-900/70 text-slate-400">
                    <th className="pb-3 font-semibold">Reference</th>
                    <th className="pb-3 font-semibold">Type</th>
                    <th className="pb-3 font-semibold">Description</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-900/40">
                  {filteredTransactions.map((tx) => {
                    const isCredit =
                      tx.type === 'deposit' ||
                      tx.type === 'profit_payout' ||
                      tx.type === 'referral_bonus';
                    return (
                      <tr key={tx.id}>
                        <td className="font-mono-num py-3.5 font-semibold text-slate-200">
                          {tx.reference}
                        </td>
                        <td className="py-3.5">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-950 px-2 py-1 text-[11px] font-semibold capitalize text-slate-200">
                            {isCredit ? (
                              <ArrowDownLeft className="h-3 w-3 text-emerald-400" />
                            ) : (
                              <ArrowUpRight className="h-3 w-3 text-amber-400" />
                            )}
                            {tx.type.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="max-w-xs py-3.5 text-slate-300">{tx.description}</td>
                        <td className="py-3.5 text-slate-400">
                          {new Date(tx.createdAt).toLocaleString('en-NG', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              tx.status === 'Completed'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : tx.status === 'Declined'
                                  ? 'bg-rose-500/15 text-rose-300'
                                  : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                        <td
                          className={`font-mono-num py-3.5 text-right font-bold ${
                            isCredit ? 'text-emerald-400' : 'text-slate-100'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatNaira(tx.amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* WITHDRAWAL TAB */}
      {activeTab === 'withdraw' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-800/80 bg-gradient-to-r from-[#0e221a] to-[#081510] p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-[#d4af37]/15 p-2.5 text-[#f3d77c]">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
                  Weekly Withdrawal Schedule · Week {Math.min(4, Math.ceil(new Date().getDate() / 7))} of 4
                </p>
                <p className="mt-0.5 text-sm font-bold text-white">
                  Weekly Bank Payout Window Open
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Request weekly withdrawals from your Available Balance directly to your registered
                  Naira bank account (minimum ₦5,000).
                </p>
              </div>
            </div>
            {profile?.accountNumber ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-900 bg-[#07130e] px-4 py-2.5 text-xs">
                <div>
                  <p className="text-[10px] font-semibold text-emerald-400 uppercase">
                    Registered Payout Bank
                  </p>
                  <p className="font-bold text-white">{profile.bankName}</p>
                  <p className="font-mono-num text-[11px] text-slate-300">
                    {profile.accountName} · {profile.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeTab('profile')}
                  className="rounded-lg border border-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:border-[#d4af37] hover:text-white"
                >
                  Edit
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onChangeTab('profile')}
                className="rounded-xl bg-[#d4af37] px-4 py-2 text-xs font-bold text-[#06110d]"
              >
                Register Bank Details
              </button>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-5">
              <h2 className="text-lg font-bold text-white">Weekly Withdrawal Request</h2>
              <p className="mt-1 text-xs text-slate-400">
                Available Balance:{' '}
                <strong className="font-mono-num text-emerald-400">
                  {formatNaira(wallet?.availableBalance || 0)}
                </strong>
              </p>

            <form onSubmit={handleWithdrawalSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Withdrawal Amount (₦)
                </label>
                <input
                  type="number"
                  min={5000}
                  step={500}
                  value={wAmount}
                  onChange={(e) => setWAmount(e.target.value)}
                  placeholder="Enter amount (min ₦5,000)"
                  className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Bank Name
                </label>
                <select
                  value={wBank}
                  onChange={(e) => setWBank(e.target.value)}
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                >
                  {NIGERIAN_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Account Name
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={wAccName}
                  onChange={(e) => setWAccName(e.target.value)}
                  placeholder="Enter account holder full name"
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Account Number (10-digit NUBAN)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={wAccNum}
                  onChange={(e) => setWAccNum(e.target.value.replace(/\D/g, ''))}
                  placeholder="0123456789"
                  className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>

              {wError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{wError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={wBusy}
                className="gold-button w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50"
              >
                {wBusy ? 'Submitting Request...' : 'Submit Withdrawal Request'}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-7">
            <h3 className="text-base font-bold text-white">Withdrawal History</h3>
            {withdrawals.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-900 bg-[#07130e] p-10 text-center">
                <p className="text-sm font-semibold text-white">No withdrawal requests yet</p>
                <p className="mt-1 text-xs text-slate-400">
                  Submitted bank payout requests will appear here with settlement status.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {withdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-900/70 bg-[#07130e] p-4"
                  >
                    <div>
                      <p className="font-mono-num text-sm font-bold text-white">
                        {formatNaira(w.amount)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300">
                        {w.bankName} · {w.accountName} ({w.accountNumber})
                      </p>
                      <p className="font-mono-num mt-0.5 text-[11px] text-slate-500">
                        Ref: {w.reference} · {new Date(w.createdAt).toLocaleString('en-NG')}
                      </p>
                      {w.adminNote && (
                        <p className="mt-1 text-[11px] text-emerald-300/90">Note: {w.adminNote}</p>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        w.status === 'Completed'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : w.status === 'Declined'
                            ? 'bg-rose-500/15 text-rose-300'
                            : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {w.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* KYC VERIFICATION TAB */}
      {activeTab === 'kyc' && (
        <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">KYC Identity Verification</h2>
              <p className="mt-1 text-xs text-slate-400">
                Verify your identity to unlock full institutional limits and priority settlements.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                kycStatus === 'Verified'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : kycStatus === 'Pending'
                    ? 'bg-amber-500/15 text-amber-300'
                    : kycStatus === 'Rejected'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-slate-800 text-slate-300'
              }`}
            >
              {kycStatus}
            </span>
          </div>

          {kycStatus === 'Verified' ? (
            <div className="mt-6 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-6">
              <div className="flex items-center gap-3 text-emerald-300">
                <BadgeCheck className="h-6 w-6" />
                <div>
                  <p className="text-sm font-bold text-white">Identity Verified</p>
                  <p className="text-xs text-emerald-200">
                    {kyc?.idType} verified on{' '}
                    {kyc?.updatedAt ? new Date(kyc.updatedAt).toLocaleDateString('en-NG') : 'file'}.
                  </p>
                </div>
              </div>
              {kyc?.reviewNote && (
                <p className="mt-3 text-xs text-slate-300">Compliance Note: {kyc.reviewNote}</p>
              )}
            </div>
          ) : kycStatus === 'Pending' ? (
            <div className="mt-6 rounded-2xl border border-amber-500/35 bg-amber-950/20 p-6">
              <div className="flex items-center gap-3 text-amber-300">
                <Clock className="h-6 w-6" />
                <div>
                  <p className="text-sm font-bold text-white">Verification Under Review</p>
                  <p className="text-xs text-amber-200">
                    Your {kyc?.idType} submission is currently being reviewed by Vantex compliance.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleKycSubmit} className="mt-6 space-y-4">
              {kycStatus === 'Rejected' && kyc?.reviewNote && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs text-rose-200">
                  <strong>Previous submission rejected:</strong> {kyc.reviewNote}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Full Legal Name (as on ID)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={kycName}
                    onChange={(e) => setKycName(e.target.value)}
                    placeholder="Enter legal full name"
                    className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={kycDob}
                    onChange={(e) => setKycDob(e.target.value)}
                    className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Government ID Type
                  </label>
                  <select
                    value={kycType}
                    onChange={(e) => setKycType(e.target.value)}
                    className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  >
                    {KYC_ID_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    ID Number
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={kycNumber}
                    onChange={(e) => setKycNumber(e.target.value)}
                    placeholder="Enter ID / NIN / Passport number"
                    className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Country of Issue
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={kycCountry}
                  onChange={(e) => setKycCountry(e.target.value)}
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>

              {kycError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 text-rose-400" />
                  <span>{kycError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={kycBusy}
                className="gold-button w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50"
              >
                {kycBusy ? 'Submitting KYC...' : 'Submit for Verification'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* SUPPORT DESK TAB */}
      {activeTab === 'support' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-white">Investor Support Desk</h2>
            <p className="mt-1 text-xs text-slate-400">
              Need help with deposits, packages, referrals, or withdrawals? Message Vantex
              Operations directly.
            </p>

            <form onSubmit={handleSupportSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Category
                </label>
                <select
                  value={supCategory}
                  onChange={(e) => setSupCategory(e.target.value)}
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
                >
                  <option>Deposits & Funding</option>
                  <option>Investment Packages</option>
                  <option>Withdrawals & Bank Payouts</option>
                  <option>Referral Bonus</option>
                  <option>KYC & Account Security</option>
                  <option>General Inquiry</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">Subject</label>
                <input
                  type="text"
                  maxLength={140}
                  value={supSubject}
                  onChange={(e) => setSupSubject(e.target.value)}
                  placeholder="Brief summary of your inquiry"
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">Message</label>
                <textarea
                  rows={4}
                  maxLength={1500}
                  value={supMessage}
                  onChange={(e) => setSupMessage(e.target.value)}
                  placeholder="Describe your request in detail..."
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>

              {supError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 text-rose-400" />
                  <span>{supError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={supBusy}
                className="gold-button inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {supBusy ? 'Sending...' : 'Submit Support Ticket'}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 lg:col-span-7">
            <h3 className="text-base font-bold text-white">Your Support Tickets</h3>
            {supportTickets.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-900 bg-[#07130e] p-10 text-center">
                <p className="text-sm font-semibold text-white">No support tickets yet</p>
                <p className="mt-1 text-xs text-slate-400">
                  Messages you send to Vantex Investor Relations and their replies will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {supportTickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-num text-[11px] font-bold text-[#f3d77c]">
                          {t.ticketRef}
                        </span>{' '}
                        <span className="text-[11px] text-slate-400">· {t.category}</span>
                        <h4 className="mt-0.5 text-sm font-bold text-white">{t.subject}</h4>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          t.status === 'Resolved'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : t.status === 'Answered'
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{t.message}</p>
                    {t.adminReply && (
                      <div className="mt-3 rounded-xl border border-emerald-800/70 bg-emerald-950/40 p-3">
                        <p className="text-[11px] font-bold text-emerald-400">
                          Vantex Support Reply
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-200">
                          {t.adminReply}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PROFILE & BANK DETAILS TAB */}
      {activeTab === 'profile' && (
        <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">Investor Profile & Bank Account Details</h2>
          <p className="mt-1 text-xs text-slate-400">
            Keep your contact information and default Naira payout bank details up to date.
          </p>

          <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={pFullName}
                  onChange={(e) => setPFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Email Address (Verified via Google)
                </label>
                <input
                  type="email"
                  value={user.email || ''}
                  disabled
                  className="w-full rounded-xl border border-emerald-900/60 bg-[#050d0a] px-4 py-3 text-sm text-slate-400"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Phone Number
                </label>
                <input
                  type="tel"
                  maxLength={30}
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">Country</label>
                <input
                  type="text"
                  maxLength={80}
                  value={pCountry}
                  onChange={(e) => setPCountry(e.target.value)}
                  placeholder="Nigeria"
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="border-t border-emerald-900/70 pt-5">
              <h3 className="text-sm font-bold text-[#f3d77c]">Bank Account Details</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Bank Name
                  </label>
                  <select
                    value={pBank}
                    onChange={(e) => setPBank(e.target.value)}
                    className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                  >
                    {NIGERIAN_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Account Name
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={pAccName}
                      onChange={(e) => setPAccName(e.target.value)}
                      placeholder="Enter account name"
                      className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Account Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={16}
                      value={pAccNum}
                      onChange={(e) => setPAccNum(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit account number"
                      className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-3 text-sm text-white outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {pError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 text-rose-400" />
                <span>{pError}</span>
              </div>
            )}

            {pSaved && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Investor profile and bank details saved.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={pBusy}
              className="gold-button w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50"
            >
              {pBusy ? 'Saving Profile...' : 'Save Investor Profile'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
