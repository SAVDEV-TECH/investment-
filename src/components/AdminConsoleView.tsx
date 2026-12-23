import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Layers,
  LifeBuoy,
  Play,
  PlusCircle,
  RefreshCw,
  Search,
  Send,
  Shield,
  Users,
  Wallet as WalletIcon,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../api';
import { AdminOverviewData, formatNaira, formatNairaCompact } from '../types';

interface AdminConsoleViewProps {
  onNotify: (type: 'success' | 'error', msg: string) => void;
  onPackagesChanged: () => void;
}

type AdminTab =
  | 'investors'
  | 'deposits'
  | 'withdrawals'
  | 'investments'
  | 'kyc'
  | 'support'
  | 'packages';

export const AdminConsoleView: React.FC<AdminConsoleViewProps> = ({
  onNotify,
  onPackagesChanged,
}) => {
  const [data, setData] = React.useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState<AdminTab>('deposits');
  const [busyKey, setBusyKey] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');

  // Direct credit modal state
  const [creditTarget, setCreditTarget] = React.useState<{ uid: string; name: string } | null>(
    null
  );
  const [creditAmount, setCreditAmount] = React.useState('50000');
  const [creditReason, setCreditReason] = React.useState('Verified bank wire settlement');

  // Support reply map
  const [replyDrafts, setReplyDrafts] = React.useState<Record<string, string>>({});

  const loadOverview = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<AdminOverviewData>('/api/admin/overview', { method: 'GET' });
      setData(res);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to load Admin Back-Office.');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  React.useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const runAction = async (key: string, fn: () => Promise<void>, successMsg: string) => {
    setBusyKey(key);
    try {
      await fn();
      onNotify('success', successMsg);
      await loadOverview();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setBusyKey(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-400">
        Loading Vantex Operations Back-Office...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-rose-300">
          Operations console unavailable. Ensure you are signed in with the administrator account.
        </p>
      </div>
    );
  }

  const { summary } = data;
  const filteredInvestors = data.investors.filter((inv) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      inv.fullName.toLowerCase().includes(q) ||
      inv.email.toLowerCase().includes(q) ||
      inv.referralCode.toLowerCase().includes(q)
    );
  });

  const adminTabs: { id: AdminTab; label: string; count?: number; icon: React.ElementType }[] = [
    { id: 'deposits', label: 'Deposits', count: summary.pendingDepositsCount, icon: ArrowDownLeft },
    {
      id: 'withdrawals',
      label: 'Withdrawals',
      count: summary.pendingWithdrawalsCount,
      icon: ArrowUpRight,
    },
    { id: 'investors', label: 'Investors', count: summary.totalInvestors, icon: Users },
    {
      id: 'investments',
      label: 'Active Positions',
      count: data.investments.filter((i) => i.status === 'Active').length,
      icon: Layers,
    },
    { id: 'kyc', label: 'KYC Queue', count: summary.pendingKycCount, icon: BadgeCheck },
    { id: 'support', label: 'Support Desk', count: summary.openTicketsCount, icon: LifeBuoy },
    { id: 'packages', label: 'Packages', icon: WalletIcon },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-amber-500/40 bg-gradient-to-r from-[#1a1f14] via-[#0e2018] to-[#081510] p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
            <Shield className="h-3.5 w-3.5" />
            VANTEX OPERATIONS BACK-OFFICE
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-white">
            Executive Monitoring & Treasury Control
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Monitor all investors, approve deposits and withdrawals, distribute weekly returns,
            review KYC submissions, and answer support tickets.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-950/70 px-4 py-2.5 text-xs font-bold text-white hover:border-[#d4af37]"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Desk
        </button>
      </div>

      {/* Executive KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-4">
          <p className="text-[11px] font-semibold text-emerald-400 uppercase">Registered Investors</p>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {summary.totalInvestors}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {summary.pendingKycCount} KYC pending review
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-4">
          <p className="text-[11px] font-semibold text-[#f3d77c] uppercase">Active Capital (AUM)</p>
          <p className="font-mono-num mt-2 text-xl font-extrabold text-white">
            {formatNairaCompact(summary.totalActiveInvested)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Wallets: {formatNairaCompact(summary.totalAvailableBalances)}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/35 bg-[#0b1b15] p-4">
          <p className="text-[11px] font-semibold text-amber-300 uppercase">Pending Deposits</p>
          <p className="font-mono-num mt-2 text-xl font-extrabold text-amber-200">
            {formatNairaCompact(summary.pendingDepositsAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {summary.pendingDepositsCount} awaiting approval
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/30 bg-[#0b1b15] p-4">
          <p className="text-[11px] font-semibold text-rose-300 uppercase">Pending Withdrawals</p>
          <p className="font-mono-num mt-2 text-xl font-extrabold text-rose-200">
            {formatNairaCompact(summary.pendingWithdrawalsAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {summary.pendingWithdrawalsCount} awaiting settlement
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-4">
          <p className="text-[11px] font-semibold text-emerald-400 uppercase">Payouts & Bonuses</p>
          <p className="font-mono-num mt-2 text-xl font-extrabold text-emerald-300">
            {formatNairaCompact(summary.totalProfitsDistributed)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Ref Bonus: {formatNairaCompact(summary.totalReferralBonuses)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {adminTabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                active
                  ? 'border-[#d4af37]/70 bg-[#d4af37]/15 text-[#f3d77c]'
                  : 'border-emerald-900/70 bg-[#0b1b15] text-slate-300 hover:border-emerald-700 hover:text-white'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              {typeof t.count === 'number' && t.count > 0 && (
                <span className="rounded-full bg-emerald-900 px-1.5 py-0.5 text-[10px] text-white">
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* DEPOSITS QUEUE */}
      {tab === 'deposits' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <h2 className="text-base font-bold text-white">Deposit Funding Requests</h2>
          {data.deposits.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">No deposit requests submitted yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.deposits.map((dep) => (
                <div
                  key={dep.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-base font-extrabold text-white">
                        {formatNaira(dep.amount)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          dep.status === 'Approved'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : dep.status === 'Declined'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {dep.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      {dep.investorName} ({dep.investorEmail}) · {dep.paymentMethod}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Bank: <strong className="text-slate-200">{dep.senderBank}</strong> · Sender:{' '}
                      <strong className="text-slate-200">{dep.senderName}</strong> · Payment Ref:{' '}
                      <span className="font-mono-num text-[#f3d77c]">{dep.paymentReference}</span>
                    </p>
                    <p className="font-mono-num mt-0.5 text-[11px] text-slate-500">
                      System Ref: {dep.reference} · {new Date(dep.createdAt).toLocaleString('en-NG')}
                    </p>
                  </div>

                  {dep.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyKey === `dep-${dep.id}`}
                        onClick={() =>
                          runAction(
                            `dep-${dep.id}`,
                            async () => {
                              await apiRequest(`/api/admin/deposits/${dep.id}`, {
                                method: 'POST',
                                body: { action: 'approve' },
                              });
                            },
                            `Approved & credited ${formatNairaCompact(dep.amount)} to ${dep.investorEmail}.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#06110d] hover:bg-emerald-400 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve & Credit
                      </button>
                      <button
                        type="button"
                        disabled={busyKey === `dep-${dep.id}`}
                        onClick={() =>
                          runAction(
                            `dep-${dep.id}`,
                            async () => {
                              await apiRequest(`/api/admin/deposits/${dep.id}`, {
                                method: 'POST',
                                body: { action: 'decline' },
                              });
                            },
                            `Declined deposit ${dep.reference}.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-950 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WITHDRAWALS QUEUE */}
      {tab === 'withdrawals' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <h2 className="text-base font-bold text-white">Withdrawal Settlement Queue</h2>
          {data.withdrawals.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">No withdrawal requests yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.withdrawals.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-base font-extrabold text-white">
                        {formatNaira(w.amount)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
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
                    <p className="mt-1 text-xs text-slate-300">
                      {w.investorName || w.accountName} ({w.investorEmail || 'Investor'})
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Pay to: <strong className="text-white">{w.bankName}</strong> ·{' '}
                      <strong className="text-white">{w.accountName}</strong> ·{' '}
                      <span className="font-mono-num text-[#f3d77c]">{w.accountNumber}</span>
                    </p>
                    <p className="font-mono-num mt-0.5 text-[11px] text-slate-500">
                      Ref: {w.reference} · {new Date(w.createdAt).toLocaleString('en-NG')}
                    </p>
                  </div>

                  {(w.status === 'Processing' || w.status === 'Pending') && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyKey === `wdr-${w.id}`}
                        onClick={() =>
                          runAction(
                            `wdr-${w.id}`,
                            async () => {
                              await apiRequest(`/api/admin/withdrawals/${w.id}`, {
                                method: 'POST',
                                body: { action: 'approve' },
                              });
                            },
                            `Marked withdrawal ${w.reference} as Paid / Completed.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#06110d] hover:bg-emerald-400 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Paid
                      </button>
                      <button
                        type="button"
                        disabled={busyKey === `wdr-${w.id}`}
                        onClick={() =>
                          runAction(
                            `wdr-${w.id}`,
                            async () => {
                              await apiRequest(`/api/admin/withdrawals/${w.id}`, {
                                method: 'POST',
                                body: { action: 'decline' },
                              });
                            },
                            `Declined withdrawal ${w.reference} and refunded investor wallet.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-950 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Decline & Refund
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* INVESTORS DIRECTORY */}
      {tab === 'investors' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">
              All Registered Investors ({filteredInvestors.length})
            </h2>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, code..."
                className="rounded-xl border border-emerald-800 bg-[#07130e] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-900/70 text-slate-400">
                  <th className="pb-3 font-semibold">Investor</th>
                  <th className="pb-3 font-semibold">KYC</th>
                  <th className="pb-3 font-semibold">Bank Details</th>
                  <th className="pb-3 font-semibold">Referrals</th>
                  <th className="pb-3 text-right font-semibold">Available</th>
                  <th className="pb-3 text-right font-semibold">Invested</th>
                  <th className="pb-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/40">
                {filteredInvestors.map((inv) => (
                  <tr key={inv.uid}>
                    <td className="py-3.5">
                      <p className="font-bold text-white">{inv.fullName}</p>
                      <p className="text-[11px] text-slate-400">{inv.email}</p>
                      <p className="font-mono-num text-[10px] text-[#f3d77c]">{inv.referralCode}</p>
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          inv.kycStatus === 'Verified'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : inv.kycStatus === 'Pending'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {inv.kycStatus}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-300">
                      {inv.accountNumber ? (
                        <div>
                          <p>{inv.bankName}</p>
                          <p className="font-mono-num text-[11px] text-slate-400">
                            {inv.accountNumber}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-500">Not set</span>
                      )}
                    </td>
                    <td className="py-3.5 text-slate-300">
                      {inv.referralCount} ({formatNairaCompact(inv.referralBonusTotal)})
                    </td>
                    <td className="font-mono-num py-3.5 text-right font-bold text-emerald-400">
                      {formatNairaCompact(inv.availableBalance)}
                    </td>
                    <td className="font-mono-num py-3.5 text-right font-bold text-white">
                      {formatNairaCompact(inv.totalInvested)}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setCreditTarget({ uid: inv.uid, name: inv.fullName })}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#f3d77c] hover:bg-[#d4af37]/20"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        Credit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ACTIVE INVESTMENTS & YIELD DISTRIBUTION */}
      {tab === 'investments' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <h2 className="text-base font-bold text-white">
            Investor Positions & Weekly Return Distribution
          </h2>
          {data.investments.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">No active investment packages yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.investments.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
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
                    <p className="mt-1 text-xs text-slate-300">
                      {inv.investorName || 'Investor'} ({inv.investorEmail || inv.ownerId.slice(0, 8)})
                    </p>
                    <p className="font-mono-num mt-0.5 text-xs text-slate-400">
                      Principal: <strong className="text-white">{formatNaira(inv.amount)}</strong> ·
                      Distributed:{' '}
                      <strong className="text-emerald-400">
                        {formatNaira(inv.accruedReturn)}
                      </strong>{' '}
                      · Cycle {inv.cyclesPaid}/{inv.totalCycles} (~{inv.estMonthlyRate}%/mo)
                    </p>
                  </div>

                  {inv.status === 'Active' && (
                    <button
                      type="button"
                      disabled={busyKey === `inv-${inv.id}`}
                      onClick={() =>
                        runAction(
                          `inv-${inv.id}`,
                          async () => {
                            await apiRequest(`/api/admin/investments/${inv.id}/distribute`, {
                              method: 'POST',
                            });
                          },
                          `Distributed weekly return cycle for ${inv.packageName}.`
                        )
                      }
                      className="gold-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Distribute Weekly Cycle
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* KYC QUEUE */}
      {tab === 'kyc' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <h2 className="text-base font-bold text-white">KYC Compliance Queue</h2>
          {data.kycSubmissions.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">No KYC submissions yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {data.kycSubmissions.map((k) => (
                <div
                  key={k.uid}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{k.fullName}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          k.status === 'Verified'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : k.status === 'Rejected'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {k.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {k.email} · {k.country} · DOB: {k.dateOfBirth}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      {k.idType}: <span className="font-mono-num text-[#f3d77c]">{k.idNumber}</span>
                    </p>
                  </div>

                  {k.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyKey === `kyc-${k.uid}`}
                        onClick={() =>
                          runAction(
                            `kyc-${k.uid}`,
                            async () => {
                              await apiRequest(`/api/admin/kyc/${k.uid}`, {
                                method: 'POST',
                                body: { action: 'approve' },
                              });
                            },
                            `Verified KYC for ${k.fullName}.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#06110d]"
                      >
                        <BadgeCheck className="h-4 w-4" />
                        Verify Investor
                      </button>
                      <button
                        type="button"
                        disabled={busyKey === `kyc-${k.uid}`}
                        onClick={() =>
                          runAction(
                            `kyc-${k.uid}`,
                            async () => {
                              await apiRequest(`/api/admin/kyc/${k.uid}`, {
                                method: 'POST',
                                body: { action: 'reject' },
                              });
                            },
                            `Rejected KYC submission for ${k.fullName}.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-bold text-rose-300"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUPPORT TICKETS */}
      {tab === 'support' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <h2 className="text-base font-bold text-white">Investor Support Desk</h2>
          {data.supportTickets.length === 0 ? (
            <p className="mt-4 text-xs text-slate-400">No support tickets yet.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {data.supportTickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-num text-xs font-bold text-[#f3d77c]">
                        {t.ticketRef}
                      </span>{' '}
                      <span className="text-xs text-slate-400">
                        · {t.investorName} ({t.investorEmail}) · {t.category}
                      </span>
                      <h4 className="mt-1 text-sm font-bold text-white">{t.subject}</h4>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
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
                  <p className="mt-2 text-xs text-slate-300">{t.message}</p>
                  {t.adminReply && (
                    <p className="mt-2 rounded-lg bg-emerald-950/50 p-2.5 text-xs text-emerald-200">
                      Current Reply: {t.adminReply}
                    </p>
                  )}

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={replyDrafts[t.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                      placeholder="Write operations response..."
                      className="flex-1 rounded-xl border border-emerald-800 bg-[#0b1b15] px-3.5 py-2 text-xs text-white outline-none focus:border-[#d4af37]"
                    />
                    <button
                      type="button"
                      disabled={busyKey === `sup-${t.id}` || !(replyDrafts[t.id] || '').trim()}
                      onClick={() =>
                        runAction(
                          `sup-${t.id}`,
                          async () => {
                            await apiRequest(`/api/admin/support/${t.id}`, {
                              method: 'POST',
                              body: { reply: replyDrafts[t.id], status: 'Resolved' },
                            });
                            setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                          },
                          `Replied and resolved ticket ${t.ticketRef}.`
                        )
                      }
                      className="gold-button inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Reply & Resolve
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PACKAGES CONTROL */}
      {tab === 'packages' && (
        <div className="mt-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
          <h2 className="text-base font-bold text-white">Package Availability Management</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex items-center justify-between rounded-xl border border-emerald-900/80 bg-[#07130e] p-4"
              >
                <div>
                  <p className="text-sm font-bold text-white">{pkg.name}</p>
                  <p className="font-mono-num text-xs text-slate-400">
                    {formatNairaCompact(pkg.minAmount)} – {formatNairaCompact(pkg.maxAmount)}
                  </p>
                  <p className="text-[11px] text-emerald-400">
                    {pkg.estMonthlyRateMin}%–{pkg.estMonthlyRateMax}% / mo · {pkg.durationDays}d
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyKey === `pkg-${pkg.id}`}
                  onClick={() =>
                    runAction(
                      `pkg-${pkg.id}`,
                      async () => {
                        await apiRequest(`/api/admin/packages/${pkg.id}`, {
                          method: 'POST',
                          body: { active: !pkg.active },
                        });
                        onPackagesChanged();
                      },
                      `${pkg.name} is now ${pkg.active ? 'Paused' : 'Active'}.`
                    )
                  }
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    pkg.active
                      ? 'bg-emerald-500/15 text-emerald-300 hover:bg-rose-500/20 hover:text-rose-300'
                      : 'bg-rose-500/15 text-rose-300 hover:bg-emerald-500/20 hover:text-emerald-300'
                  }`}
                >
                  {pkg.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Direct Treasury Credit Modal */}
      {creditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-emerald-800 bg-[#0b1b15] p-6">
            <h3 className="text-lg font-bold text-white">
              Direct Treasury Credit — {creditTarget.name}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Credit verified funds directly to this investor&apos;s Available Balance with a full
              ledger entry.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Amount (₦)
                </label>
                <input
                  type="number"
                  min={1000}
                  max={10000000}
                  step={1000}
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Audit Note
                </label>
                <input
                  type="text"
                  maxLength={180}
                  value={creditReason}
                  onChange={(e) => setCreditReason(e.target.value)}
                  className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-4 py-2.5 text-xs text-white"
                />
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setCreditTarget(null)}
                className="flex-1 rounded-xl border border-emerald-800 py-2.5 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyKey === `credit-${creditTarget.uid}`}
                onClick={async () => {
                  const target = creditTarget;
                  await runAction(
                    `credit-${target.uid}`,
                    async () => {
                      await apiRequest(`/api/admin/investors/${target.uid}/credit`, {
                        method: 'POST',
                        body: { amount: Number(creditAmount), reason: creditReason },
                      });
                      setCreditTarget(null);
                    },
                    `Credited ${formatNairaCompact(Number(creditAmount))} to ${target.name}.`
                  );
                }}
                className="gold-button flex-1 rounded-xl py-2.5 text-xs font-bold"
              >
                Confirm Credit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
