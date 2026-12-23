import React from 'react';
import { AlertCircle, Building2, CheckCircle2, CreditCard, X } from 'lucide-react';
import { NIGERIAN_BANKS, formatNairaCompact } from '../types';

interface DepositModalProps {
  open: boolean;
  defaultName?: string;
  defaultBank?: string;
  onClose: () => void;
  onSubmitDeposit: (payload: {
    amount: number;
    paymentMethod: 'Bank Transfer' | 'Card / Gateway';
    senderBank: string;
    senderName: string;
    paymentReference: string;
  }) => Promise<void>;
}

const PRESETS = [15000, 30000, 47000, 100000, 500000, 1000000];

export const DepositModal: React.FC<DepositModalProps> = ({
  open,
  defaultName,
  defaultBank,
  onClose,
  onSubmitDeposit,
}) => {
  const [amount, setAmount] = React.useState(50000);
  const [paymentMethod, setPaymentMethod] = React.useState<'Bank Transfer' | 'Card / Gateway'>(
    'Bank Transfer'
  );
  const [senderBank, setSenderBank] = React.useState(defaultBank || NIGERIAN_BANKS[0]);
  const [senderName, setSenderName] = React.useState(defaultName || '');
  const [paymentReference, setPaymentReference] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setSenderName((prev) => prev || defaultName || '');
      if (defaultBank) setSenderBank(defaultBank);
      setError('');
    }
  }, [open, defaultName, defaultBank]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (amount < 5000 || amount > 10000000) {
      setError('Funding amount must be between ₦5,000 and ₦10,000,000.');
      return;
    }
    if (!senderName.trim()) {
      setError('Please enter the sender account holder name.');
      return;
    }
    if (paymentReference.trim().length < 4) {
      setError('Please enter your bank transfer session ID or payment reference.');
      return;
    }
    setLoading(true);
    try {
      await onSubmitDeposit({
        amount,
        paymentMethod,
        senderBank,
        senderName: senderName.trim(),
        paymentReference: paymentReference.trim(),
      });
      setPaymentReference('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit funding request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-emerald-800/80 bg-[#0b1b15] p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-2.5 py-0.5 text-xs font-semibold text-[#f3d77c]">
              <Building2 className="h-3.5 w-3.5" />
              Treasury Settlement Desk
            </span>
            <h3 className="mt-2 text-xl font-bold text-white">Fund Investor Wallet</h3>
            <p className="mt-1 text-xs text-slate-400">
              Submit your Naira transfer details below. Treasury Operations verifies and credits
              your available balance promptly.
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

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPaymentMethod('Bank Transfer')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              paymentMethod === 'Bank Transfer'
                ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d77c]'
                : 'border-emerald-900 bg-[#07130e] text-slate-300'
            }`}
          >
            <Building2 className="h-4 w-4" />
            Bank Transfer (NIBSS)
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('Card / Gateway')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              paymentMethod === 'Card / Gateway'
                ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d77c]'
                : 'border-emerald-900 bg-[#07130e] text-slate-300'
            }`}
          >
            <CreditCard className="h-4 w-4" />
            Gateway Transfer
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-emerald-900/80 bg-[#07130e] p-4 text-xs">
          <p className="font-semibold text-emerald-400">Vantex Capital Treasury Instructions</p>
          <p className="mt-1 leading-relaxed text-slate-300">
            Complete your Naira transfer via your banking app or payment gateway, then enter the
            exact transaction reference below so our operations desk can match and credit your
            account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Quick Select Amount (₦)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`font-mono-num rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                    amount === preset
                      ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f3d77c]'
                      : 'border-emerald-900 bg-[#07130e] text-slate-300 hover:border-emerald-700'
                  }`}
                >
                  {formatNairaCompact(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Deposit Amount (₦)
            </label>
            <input
              type="number"
              min={5000}
              max={10000000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="font-mono-num w-full rounded-xl border border-emerald-800/80 bg-[#07130e] px-4 py-3 text-base font-semibold text-white outline-none focus:border-[#d4af37]"
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Originating Bank
              </label>
              <select
                value={senderBank}
                onChange={(e) => setSenderBank(e.target.value)}
                className="w-full rounded-xl border border-emerald-800/80 bg-[#07130e] px-3 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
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
                Sender Account Name
              </label>
              <input
                type="text"
                maxLength={120}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Name on bank account"
                className="w-full rounded-xl border border-emerald-800/80 bg-[#07130e] px-3 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Transfer / Payment Reference ID
            </label>
            <input
              type="text"
              maxLength={100}
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              placeholder="e.g., NIBSS-20261223-884920"
              className="font-mono-num w-full rounded-xl border border-emerald-800/80 bg-[#07130e] px-4 py-2.5 text-xs text-white outline-none focus:border-[#d4af37]"
              required
            />
          </div>

          <p className="text-[11px] text-slate-400">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-400" />
            Once confirmed by Vantex Operations, your balance updates automatically and you will
            receive an in-app notification.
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
              disabled={loading}
              className="gold-button flex-1 rounded-xl px-4 py-3 text-sm font-bold disabled:opacity-50"
            >
              {loading ? 'Submitting...' : `Submit ${formatNairaCompact(amount)} Deposit`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
