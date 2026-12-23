import React from 'react';
import { AlertCircle, Building2, CheckCircle2, Gift, ShieldCheck, X } from 'lucide-react';
import { NIGERIAN_BANKS } from '../types';

interface OnboardingModalProps {
  open: boolean;
  defaultName: string;
  email: string;
  defaultReferralCode: string;
  alreadyReferred: boolean;
  onSkip: () => void;
  onComplete: (payload: {
    fullName: string;
    phone: string;
    country: string;
    bankName: string;
    accountName: string;
    accountNumber: string;
    referralCode?: string;
  }) => Promise<void>;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  open,
  defaultName,
  email,
  defaultReferralCode,
  alreadyReferred,
  onSkip,
  onComplete,
}) => {
  const [fullName, setFullName] = React.useState(defaultName);
  const [phone, setPhone] = React.useState('');
  const [country, setCountry] = React.useState('Nigeria');
  const [bankName, setBankName] = React.useState(NIGERIAN_BANKS[0]);
  const [accountName, setAccountName] = React.useState(defaultName);
  const [accountNumber, setAccountNumber] = React.useState('');
  const [referralCode, setReferralCode] = React.useState(defaultReferralCode || '');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (open) {
      setFullName((prev) => prev || defaultName);
      setAccountName((prev) => prev || defaultName);
      if (defaultReferralCode && !referralCode) {
        setReferralCode(defaultReferralCode);
      }
      setError('');
    }
  }, [open, defaultName, defaultReferralCode, referralCode]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full legal name.');
      return;
    }
    if (!accountName.trim()) {
      setError('Please enter the account name on your bank account.');
      return;
    }
    if (!/^[0-9]{10,16}$/.test(accountNumber.trim())) {
      setError('Please enter a valid 10-digit NUBAN bank account number.');
      return;
    }
    const cleanRef = referralCode.trim().toUpperCase();
    if (cleanRef && !alreadyReferred && !/^VTX-[A-Z0-9]{6,10}$/.test(cleanRef)) {
      setError('Referral code must match format VTX-XXXXXX (or leave blank).');
      return;
    }

    setSaving(true);
    try {
      await onComplete({
        fullName: fullName.trim(),
        phone: phone.trim(),
        country: country.trim() || 'Nigeria',
        bankName,
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
        referralCode: !alreadyReferred && cleanRef ? cleanRef : undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save registration details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#d4af37]/45 bg-[#0b1b15] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
              <Building2 className="h-3.5 w-3.5" />
              INVESTOR REGISTRATION
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-white sm:text-2xl">
              Complete Your Profile & Bank Details
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Register your contact information and payout bank account once for fast weekly
              withdrawals and smooth Naira settlement.
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            title="Complete later"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-900/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Personal Info */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Full Name *
              </label>
              <input
                type="text"
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Verified Email
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full rounded-xl border border-emerald-900/60 bg-[#050d0a] px-3.5 py-2.5 text-sm text-slate-400"
              />
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Phone Number
              </label>
              <input
                type="tel"
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Country</label>
              <input
                type="text"
                maxLength={80}
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Nigeria"
                className="w-full rounded-xl border border-emerald-800 bg-[#07130e] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          {/* Bank Account Details */}
          <div className="rounded-2xl border border-[#d4af37]/30 bg-[#07130e] p-4 space-y-3.5">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#f3d77c]" />
              <h3 className="text-xs font-bold tracking-wider text-[#f3d77c] uppercase">
                Payout Bank Account Details
              </h3>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Bank Name *
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full rounded-xl border border-emerald-800 bg-[#0b1b15] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
                required
              >
                {NIGERIAN_BANKS.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Account Name *
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Account holder name"
                  className="w-full rounded-xl border border-emerald-800 bg-[#0b1b15] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Account Number (10-digit NUBAN) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="0123456789"
                  className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#0b1b15] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#d4af37]"
                  required
                />
              </div>
            </div>
          </div>

          {/* Optional Referral Code */}
          {!alreadyReferred && (
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Gift className="h-3.5 w-3.5 text-[#f3d77c]" />
                Referral Code (Optional)
              </label>
              <input
                type="text"
                maxLength={16}
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="e.g., VTX-A1B2C3"
                className="font-mono-num w-full rounded-xl border border-emerald-800 bg-[#07130e] px-3.5 py-2.5 text-sm text-white uppercase outline-none focus:border-[#d4af37]"
              />
            </div>
          )}

          <p className="flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            Your bank details are stored privately and used only to pre-fill your weekly withdrawal
            requests.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
            <button
              type="button"
              onClick={onSkip}
              className="rounded-xl border border-emerald-800/80 px-5 py-3 text-xs font-semibold text-slate-300 hover:bg-emerald-950 sm:w-auto"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={saving}
              className="gold-button inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg shadow-[#d4af37]/15 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Saving Registration...' : 'Save Bank Details & Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
