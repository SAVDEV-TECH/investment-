import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Gift, Layers, ShieldCheck } from 'lucide-react';
import { AppView, InvestmentPackage, formatNairaCompact } from '../types';
import { Footer } from './Footer';

interface PackagesPageProps {
  packages: InvestmentPackage[];
  loadingPackages: boolean;
  onSelectPackage: (pkg: InvestmentPackage) => void;
  onNavigate: (view: AppView) => void;
  onOpenReferrals: () => void;
}

export const PackagesPage: React.FC<PackagesPageProps> = ({
  packages,
  loadingPackages,
  onSelectPackage,
  onNavigate,
  onOpenReferrals,
}) => {
  const [durationFilter, setDurationFilter] = React.useState<'all' | 30 | 60 | 90>('all');
  const [calcAmount, setCalcAmount] = React.useState(100000);
  const [calcMonths, setCalcMonths] = React.useState(6);
  const [calcReferrals, setCalcReferrals] = React.useState(3);

  const visiblePackages = React.useMemo(() => {
    if (durationFilter === 'all') return packages;
    return packages.filter((p) => p.durationDays === durationFilter);
  }, [packages, durationFilter]);

  const matchedPkg = React.useMemo(() => {
    const found = packages.find(
      (p) => calcAmount >= p.minAmount && calcAmount <= p.maxAmount
    );
    return found || packages[packages.length - 1] || null;
  }, [packages, calcAmount]);

  const estMonthlyRate = matchedPkg
    ? (matchedPkg.estMonthlyRateMin + matchedPkg.estMonthlyRateMax) / 2
    : 12;

  const projectionData = React.useMemo(() => {
    const points = [];
    for (let m = 0; m <= calcMonths; m++) {
      const estProfit = Math.round(calcAmount * (estMonthlyRate / 100) * m);
      points.push({
        label: m === 0 ? 'Start' : `Mo ${m}`,
        portfolio: calcAmount + estProfit,
        principal: calcAmount,
      });
    }
    return points;
  }, [calcAmount, calcMonths, estMonthlyRate]);

  const estMonthlyProfit = Math.round(calcAmount * (estMonthlyRate / 100));
  const estWeeklyPayout = Math.round(estMonthlyProfit / 4);
  const estTotalProfit = estMonthlyProfit * calcMonths;
  const estReferralBonus = Math.round(calcReferrals * calcAmount * 0.05);

  return (
    <div className="emerald-glow">
      {/* Page Hero Header */}
      <section className="border-b border-emerald-900/50 bg-[#081611]/70 py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 px-3.5 py-1 text-xs font-semibold text-[#f3d77c]">
            <Layers className="h-3.5 w-3.5" />
            VANTEX INVESTMENT PACKAGES
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Structured Tiers From <span className="gold-gradient-text">₦15,000 to ₦2,000,000</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Select a cryptocurrency and financial market trading package aligned with your capital
            horizon, backed by weekly distribution reporting and full audit ledger transparency.
          </p>

          {/* Horizon Filter Pills */}
          <div className="mt-8 inline-flex flex-wrap justify-center gap-2 rounded-2xl border border-emerald-900/80 bg-[#07130e] p-1.5">
            {[
              { id: 'all' as const, label: 'All Packages' },
              { id: 30 as const, label: '30-Day Cycle' },
              { id: 60 as const, label: '60-Day Cycle' },
              { id: 90 as const, label: '90-Day Cycle' },
            ].map((f) => (
              <button
                key={String(f.id)}
                type="button"
                onClick={() => setDurationFilter(f.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  durationFilter === f.id
                    ? 'gold-button shadow-md'
                    : 'text-slate-300 hover:bg-emerald-950 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {loadingPackages ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-emerald-900/60 bg-[#0b1b15]"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePackages.map((pkg) => {
              const featured = pkg.slug === 'growth' || pkg.slug === 'platinum';
              return (
                <div
                  key={pkg.id}
                  className={`relative flex flex-col justify-between rounded-2xl border p-6 transition hover:-translate-y-0.5 ${
                    featured
                      ? 'border-[#d4af37]/60 bg-gradient-to-b from-[#13291f] to-[#0b1a14] shadow-xl shadow-[#d4af37]/5'
                      : 'border-emerald-900/80 bg-[#0b1b15]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-white">{pkg.name}</h2>
                      {pkg.badge && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            featured
                              ? 'bg-[#d4af37]/20 text-[#f3d77c]'
                              : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="font-mono-num text-3xl font-extrabold text-white">
                        {formatNairaCompact(pkg.minAmount)}
                      </span>
                      <span className="text-xs text-slate-400">
                        up to {formatNairaCompact(pkg.maxAmount)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-lg border border-emerald-800/80 bg-[#07130e] px-2.5 py-1 text-xs font-medium text-emerald-300">
                        Target {pkg.estMonthlyRateMin}%–{pkg.estMonthlyRateMax}% / mo*
                      </span>
                      <span className="rounded-lg border border-emerald-800/80 bg-[#07130e] px-2.5 py-1 text-xs font-medium text-slate-300">
                        {pkg.durationDays} Days
                      </span>
                    </div>

                    {pkg.description && (
                      <p className="mt-4 text-xs leading-relaxed text-slate-400">
                        {pkg.description}
                      </p>
                    )}

                    <ul className="mt-5 space-y-2.5">
                      {(pkg.features || []).map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-slate-200">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                      featured
                        ? 'gold-button shadow-lg shadow-[#d4af37]/15'
                        : 'border border-emerald-700 bg-emerald-950/70 text-white hover:border-[#d4af37]/60 hover:bg-emerald-900/60'
                    }`}
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          *Target monthly percentages represent variable strategy benchmarks. Cryptocurrency and
          financial market investments carry risk and returns are not guaranteed.
        </p>

        {/* Weekly Withdrawal Schedule */}
        <div className="mt-12 rounded-3xl border border-emerald-900/80 bg-gradient-to-r from-[#0d2118] via-[#0b1b15] to-[#081510] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300 uppercase">
                Weekly Settlement Calendar
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                4 Weekly Withdrawal Windows Every Month
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                Portfolio performance distributions are credited weekly to your Available Balance
                and can be withdrawn directly to your registered Naira bank account across four
                settlement cycles each month.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="shrink-0 rounded-xl border border-[#d4af37]/50 bg-[#d4af37]/10 px-4 py-2.5 text-xs font-bold text-[#f3d77c] transition hover:bg-[#d4af37]/20"
            >
              View Schedule in Portal
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { week: 'Week 1', label: 'Cycle 1 Settlement', detail: 'Variable trading return credited to wallet' },
              { week: 'Week 2', label: 'Cycle 2 Settlement', detail: 'Open weekly withdrawal window to registered bank' },
              { week: 'Week 3', label: 'Cycle 3 Settlement', detail: 'Variable trading return credited to wallet' },
              { week: 'Week 4', label: 'Cycle 4 & Maturity', detail: 'Final monthly cycle settlement (+ principal on maturity)' },
            ].map((item) => (
              <div
                key={item.week}
                className="rounded-2xl border border-emerald-900/70 bg-[#07130e] p-4"
              >
                <p className="font-mono-num text-xs font-bold text-[#f3d77c]">{item.week}</p>
                <p className="mt-1 text-sm font-bold text-white">{item.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Return & Referral Estimator */}
      <section className="border-t border-emerald-900/50 bg-[#081611] py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-block rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1 text-xs font-semibold text-[#f3d77c]">
                RETURN & REFERRAL ESTIMATOR
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-white">
                Calculate Potential Growth & 5% Referral Rewards
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Test different allocation amounts and horizons to see which package tier fits your
                strategy—plus estimate extra income from inviting fellow investors.
              </p>

              <div className="mt-7 space-y-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Investment Amount</span>
                    <span className="font-mono-num text-[#f3d77c]">
                      {formatNairaCompact(calcAmount)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15000}
                    max={2000000}
                    step={5000}
                    value={calcAmount}
                    onChange={(e) => setCalcAmount(Number(e.target.value))}
                    className="mt-2.5 w-full accent-[#d4af37]"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                    <span>₦15,000</span>
                    <span>Tier: {matchedPkg?.name || 'Silver Package'}</span>
                    <span>₦2,000,000</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Horizon</span>
                    <span className="font-mono-num text-emerald-400">{calcMonths} Months</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={calcMonths}
                    onChange={(e) => setCalcMonths(Number(e.target.value))}
                    className="mt-2.5 w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Referred Investors (5% Bonus Each)</span>
                    <span className="font-mono-num text-white">{calcReferrals} Investors</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={calcReferrals}
                    onChange={(e) => setCalcReferrals(Number(e.target.value))}
                    className="mt-2.5 w-full accent-[#d4af37]"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-emerald-900/80 bg-[#0b1b15] p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-emerald-900/80 bg-[#07130e] p-4">
                    <p className="text-xs text-slate-400">Est. Weekly Payout</p>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-emerald-400">
                      {formatNairaCompact(estWeeklyPayout)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">4 cycles per month</p>
                  </div>
                  <div className="rounded-2xl border border-emerald-900/80 bg-[#07130e] p-4">
                    <p className="text-xs text-slate-400">Est. {calcMonths}-Mo Return</p>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-white">
                      {formatNairaCompact(estTotalProfit)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      ~{estMonthlyRate}% target monthly*
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#d4af37]/35 bg-[#d4af37]/5 p-4">
                    <p className="text-xs text-slate-300">Est. Referral Bonus</p>
                    <p className="font-mono-num mt-1 text-xl font-extrabold text-[#f3d77c]">
                      {formatNairaCompact(estReferralBonus)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      5% × {calcReferrals} referrals
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={projectionData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="pkgCalcGold" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#d4af37" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#d4af37" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#133326" />
                      <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
                      <YAxis
                        stroke="#64748b"
                        fontSize={12}
                        tickFormatter={(v) => `₦${Math.round(v / 1000)}k`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#07130e',
                          borderColor: '#1b4332',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                        formatter={(val: number, name: string) => [
                          formatNairaCompact(val),
                          name === 'portfolio' ? 'Est. Total Value' : 'Principal',
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="portfolio"
                        stroke="#d4af37"
                        strokeWidth={2.5}
                        fill="url(#pkgCalcGold)"
                      />
                      <Area
                        type="monotone"
                        dataKey="principal"
                        stroke="#10b981"
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        fill="none"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-900/80 bg-[#07130e] px-4 py-3.5 text-xs">
                  <div className="flex items-center gap-2 text-slate-300">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>Want to earn extra 5% referral bonuses on top of your packages?</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenReferrals}
                    className="inline-flex items-center gap-1.5 font-bold text-[#f3d77c] hover:underline"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    Get Referral Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer onNavigate={onNavigate} />
    </div>
  );
};
