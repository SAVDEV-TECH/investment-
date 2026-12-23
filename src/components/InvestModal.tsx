import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Wallet as WalletIcon, X } from 'lucide-react';
import { InvestmentPackage, Wallet, formatNaira, formatNairaCompact } from '../types';

interface InvestModalProps {
  pkg: InvestmentPackage | null;
  wallet: Wallet | null;
  onClose: () => void;
  onConfirmInvest: (packageId: string, amount: number) => Promise<void>;
  onOpenDeposit: () => void;
}

export const InvestModal: React.FC<InvestModalProps> = ({
  pkg,
  wallet,
  onClose,
  onConfirmInvest,
  onOpenDeposit,
}) => {
  const [amount, setAmount] = React.useState<number>(pkg?.minAmount || 15000);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (pkg) {
      setAmount(pkg.minAmount);
      setError('');
    }
  }, [pkg]);

  if (!pkg) return null;

  const available = wallet?.availableBalance || 0;
  const insufficient = amount > available;
  const avgMonthlyRate = (pkg.estMonthlyRateMin + pkg.estMonthlyRateMax) / 2;
  const months = pkg.durationDays / 30;
  const estTotalReturn = Math.round(amount * (avgMonthlyRate / 100) * months);
  const estWeekly = Math.round((amount * (avgMonthlyRate / 100)) / 4);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (amount < pkg.minAmount || amount > pkg.maxAmount) {
      setError(
        `Please enter between ${formatNairaCompact(pkg.minAmount)} and ${formatNairaCompact(pkg.maxAmount)}.`
      );
      return;
    }
    if (insufficient) {
      setError('Insufficient available balance. Please fund your wallet first.');
      return;
    }
    setLoading(true);
    try {
      await onConfirmInvest(pkg.id, amount);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to activate package.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-2.5 py-0.5 text-xs font-semibold text-[#f3d77c]">
              {pkg.badge || 'Investment Tier'}
            </span>
            <h3 className="mt-2 text-xl font-bold text-white">Activate {pkg.name}</h3>
            <p className="mt-1 text-xs text-slate-400">
              {pkg.durationDays}-day cycle · Projected {pkg.estMonthlyRateMin}%–{pkg.estMonthlyRateMax}% monthly target
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-900/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-900/80 bg-[#07130e] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <WalletIcon className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-medium text-slate-300">Available Balance</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-sm font-bold text-white">{formatNaira(available)}</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              + Fund Wallet
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-300 uppercase">
              Allocation Amount (₦)
            </label>
            <input
              type="number"
              min={pkg.minAmount}
              max={pkg.maxAmount}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="font-mono-num w-full rounded-xl border border-emerald-800/80 bg-[#07130e] px-4 py-3 text-base font-semibold text-white outline-none focus:border-[#d4af37]"
              required
            />
            <div className="mt-1.5 flex justify-between text-xs text-slate-400">
              <span>Min: {formatNairaCompact(pkg.minAmount)}</span>
              <span>Max: {formatNairaCompact(pkg.maxAmount)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-emerald-900/70 bg-[#081711] p-4">
            <div>
              <p className="text-xs text-slate-400">Est. Weekly Distribution</p>
              <p className="font-mono-num mt-1 text-base font-bold text-emerald-400">
                ~{formatNairaCompact(estWeekly)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Est. {pkg.durationDays}-Day Return</p>
              <p className="font-mono-num mt-1 text-base font-bold text-[#f3d77c]">
                ~{formatNairaCompact(estTotalReturn)}
              </p>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-400" />
            Projected figures are variable estimates based on target trading performance and are not
            guaranteed.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-emerald-800/80 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-emerald-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || insufficient}
              className="gold-button flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-50"
            >
              {loading ? 'Activating...' : 'Confirm Investment'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
