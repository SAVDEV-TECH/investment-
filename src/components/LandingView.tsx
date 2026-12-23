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
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Gift,
  Globe2,
  Headphones,
  Layers,
  LineChart,
  Quote,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { InvestmentPackage, formatNairaCompact } from '../types';

interface LandingViewProps {
  packages: InvestmentPackage[];
  loadingPackages: boolean;
  isSignedIn: boolean;
  onSelectPackage: (pkg: InvestmentPackage) => void;
  onOpenDashboard: () => void;
  onOpenReferrals: () => void;
}

const CORE_VALUES = [
  {
    title: 'Transparency',
    description: 'Maintaining honesty and openness in our operations.',
    icon: Shield,
  },
  {
    title: 'Innovation',
    description: 'Embracing modern trading technologies.',
    icon: Sparkles,
  },
  {
    title: 'Professionalism',
    description: 'Upholding high standards in everything we do.',
    icon: Award,
  },
  {
    title: 'Integrity',
    description: 'Building relationships through accountability and trust.',
    icon: CheckCircle2,
  },
  {
    title: 'Responsibility',
    description: 'Recognizing and managing financial market risks.',
    icon: Compass,
  },
];

const HERO_CHART_DATA = [
  { month: 'M1', value: 100000 },
  { month: 'M2', value: 112000 },
  { month: 'M3', value: 126500 },
  { month: 'M4', value: 141200 },
  { month: 'M5', value: 158400 },
  { month: 'M6', value: 179600 },
];

export const LandingView: React.FC<LandingViewProps> = ({
  packages,
  loadingPackages,
  isSignedIn,
  onSelectPackage,
  onOpenDashboard,
  onOpenReferrals,
}) => {
  const [calcAmount, setCalcAmount] = React.useState(100000);
  const [calcMonths, setCalcMonths] = React.useState(6);
  const [calcReferrals, setCalcReferrals] = React.useState(3);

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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-emerald-900/50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#f3d77c]">
              <Globe2 className="h-3.5 w-3.5" />
              ESTABLISHED 2018 · NEW ZEALAND · GLOBAL DIGITAL FINANCE
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Build Long-Term Wealth in{' '}
              <span className="gold-gradient-text">Digital & Financial Markets</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Vantex Capital combines market research, modern trading technology, and disciplined
              risk management to help African and global investors participate in cryptocurrency
              and international financial markets—starting from{' '}
              <span className="font-mono-num font-semibold text-white">₦15,000</span> up to{' '}
              <span className="font-mono-num font-semibold text-white">₦2,000,000</span>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="gold-button inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-xl shadow-[#d4af37]/15 transition"
              >
                Explore Packages
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700/80 bg-emerald-950/60 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-emerald-500 hover:bg-emerald-900/50"
              >
                {isSignedIn ? 'Go to Investor Portal' : 'Open Investor Portal'}
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-emerald-900/60 pt-7 sm:max-w-lg">
              <div>
                <p className="font-mono-num text-2xl font-extrabold text-white">2018</p>
                <p className="mt-0.5 text-xs text-slate-400">Founded in New Zealand</p>
              </div>
              <div>
                <p className="font-mono-num text-2xl font-extrabold text-emerald-400">₦15k–₦2M</p>
                <p className="mt-0.5 text-xs text-slate-400">Flexible Package Tiers</p>
              </div>
              <div>
                <p className="font-mono-num text-2xl font-extrabold text-[#f3d77c]">5%</p>
                <p className="mt-0.5 text-xs text-slate-400">Instant Referral Bonus</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-emerald-800/70 bg-gradient-to-b from-[#0e221a] to-[#081510] p-6 shadow-2xl shadow-black/60">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                    Silver Desk Model Portfolio
                  </p>
                  <p className="font-mono-num mt-1 text-2xl font-extrabold text-white">
                    ₦179,600
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Weekly Tracking
                </span>
              </div>

              <div className="mt-5 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={HERO_CHART_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="heroGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#133326" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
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
                      formatter={(val: number) => [formatNairaCompact(val), 'Projected Value']}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#heroGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-900/70 bg-[#07130e] p-3.5">
                  <p className="text-[11px] text-slate-400">Starter Entry</p>
                  <p className="font-mono-num mt-0.5 text-sm font-bold text-white">₦15,000</p>
                  <p className="mt-0.5 text-[11px] text-emerald-400">30-Day Horizon</p>
                </div>
                <div className="rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/5 p-3.5">
                  <p className="text-[11px] text-slate-400">Partner Rewards</p>
                  <p className="font-mono-num mt-0.5 text-sm font-bold text-[#f3d77c]">5% Bonus</p>
                  <p className="mt-0.5 text-[11px] text-slate-300">On First Package</p>
                </div>
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
                *Illustrative portfolio trajectory. Cryptocurrency and financial trading involve
                market risk; actual performance varies with market conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars Bar */}
      <section className="border-b border-emerald-900/50 bg-[#081611]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:px-8">
          {[
            { icon: Shield, title: 'Risk-Managed Desk', sub: 'Disciplined position sizing' },
            { icon: LineChart, title: 'Expert Trading Team', sub: 'Crypto & global FX research' },
            { icon: Layers, title: 'Multiple Packages', sub: '6 flexible Naira tiers' },
            { icon: Zap, title: 'Tracked Withdrawals', sub: 'Direct bank payout settlement' },
            { icon: Headphones, title: '24/7 Support Desk', sub: 'Dedicated investor care' },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-emerald-900/60 bg-[#0b1c15]/80 p-4"
            >
              <div className="rounded-xl bg-[#d4af37]/10 p-2 text-[#e7c867]">
                <item.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Investment Packages */}
      <section id="packages" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            INVESTMENT PACKAGES
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Flexible Packages Built for Every Investor
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            Start from ₦15,000 and scale up to ₦2,000,000 with transparent cycle durations,
            weekly performance distributions, and full ledger visibility inside your investor portal.
          </p>
        </div>

        {loadingPackages ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-emerald-900/60 bg-[#0b1b15]"
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => {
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
                      <h3 className="text-lg font-bold text-white">{pkg.name}</h3>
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
      </section>

      {/* Interactive Calculator */}
      <section id="calculator" className="border-y border-emerald-900/50 bg-[#081611] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-block rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1 text-xs font-semibold text-[#f3d77c]">
                RETURN & REFERRAL ESTIMATOR
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-white">
                Plan Your Allocation & Referral Rewards
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Adjust your capital allocation, investment horizon, and invited investors to
                estimate weekly distributions alongside 5% referral bonuses.
              </p>

              <div className="mt-8 space-y-6 rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6">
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
                    <AreaChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="calcGold" x1="0" y1="0" x2="0" y2="1">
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
                        fill="url(#calcGold)"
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
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Referral Bonus Program */}
      <section id="referral-program" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#d4af37]/40 bg-gradient-to-br from-[#122a1f] via-[#0b1c15] to-[#07130e] p-8 sm:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1 text-xs font-semibold text-[#f3d77c]">
                <Gift className="h-3.5 w-3.5" />
                REFERRER BONUS PROGRAM
              </div>
              <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
                Earn a <span className="gold-gradient-text">5% Referral Bonus</span> on Every
                Invited Investor
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Share your unique Vantex Capital referral link or code with friends and colleagues.
                The moment a referred investor activates their first investment package, a 5% bonus
                is automatically credited directly to your available balance and recorded in your
                transaction ledger.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenReferrals}
                  className="gold-button inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-lg shadow-[#d4af37]/15"
                >
                  <Users className="h-4 w-4" />
                  Get My Referral Link
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              {[
                {
                  step: '01',
                  title: 'Copy Your Unique Code',
                  desc: 'Sign in to receive your personal VTX-XXXXXX referral link immediately.',
                },
                {
                  step: '02',
                  title: 'Invite Investors to Join',
                  desc: 'Invited users register via your link or apply your code inside their portal.',
                },
                {
                  step: '03',
                  title: 'Receive 5% Instant Credit',
                  desc: 'Earn 5% of their first package straight into your withdrawable balance.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="flex items-start gap-4 rounded-2xl border border-emerald-900/70 bg-[#07130e]/90 p-4"
                >
                  <span className="font-mono-num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/10 text-xs font-bold text-[#f3d77c]">
                    {s.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{s.title}</h4>
                    <p className="mt-0.5 text-xs text-slate-400">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Vantex Capital */}
      <section id="about" className="border-t border-emerald-900/50 bg-[#081611] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              ESTABLISHED: 2018 | NEW ZEALAND
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              About Vantex Capital
            </h2>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="rounded-3xl border border-emerald-900/80 bg-[#0b1b15] p-8 lg:col-span-7">
              <h3 className="text-xl font-bold text-[#f3d77c]">Company Story</h3>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-300">
                <p>
                  Vantex Capital is a cryptocurrency and financial trading company established in
                  2018 by its founder, <strong className="text-white">Smith Jones</strong>, from
                  New Zealand.
                </p>
                <p>
                  Founded on a vision of exploring opportunities in the rapidly evolving global
                  financial markets, Vantex Capital was created to bring a professional and
                  forward-thinking approach to cryptocurrency trading and other financial trading
                  platforms.
                </p>
                <p>
                  Since its establishment, the company has focused on cryptocurrency markets,
                  digital assets, financial technologies, and emerging trading opportunities. Our
                  approach is built around market research, strategic analysis, innovation, and
                  responsible financial management.
                </p>
                <p>
                  At Vantex Capital, we believe that the future of finance is driven by technology,
                  knowledge, and global connectivity. We aim to create opportunities for
                  individuals and businesses to better understand and participate in the evolving
                  world of digital finance.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="flex-1 rounded-3xl border border-emerald-900/80 bg-[#0b1b15] p-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
                    <Target className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Our Mission</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  Our mission is to build a trusted and innovative trading company that embraces
                  modern financial technology, explores global market opportunities, and promotes
                  transparency, professionalism, and responsible trading practices.
                </p>
              </div>

              <div className="flex-1 rounded-3xl border border-[#d4af37]/30 bg-[#0b1b15] p-7">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#d4af37]/15 p-2.5 text-[#f3d77c]">
                    <Globe2 className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Our Vision</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  To become a globally recognized name in cryptocurrency and financial trading by
                  combining innovation, expertise, and responsible business practices.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-14">
            <h3 className="text-center text-xl font-bold text-white">Our Core Values</h3>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {CORE_VALUES.map((val) => (
                <div
                  key={val.title}
                  className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-5"
                >
                  <div className="inline-flex rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                    <val.icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 text-sm font-bold text-white">{val.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{val.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 rounded-3xl border border-[#d4af37]/35 bg-gradient-to-r from-[#0e221a] via-[#0b1c15] to-[#0e221a] p-8 sm:p-10">
            <div className="mx-auto max-w-3xl text-center">
              <Quote className="mx-auto h-9 w-9 text-[#d4af37]/70" />
              <h3 className="mt-3 text-sm font-bold tracking-widest text-[#f3d77c] uppercase">
                A Message From Our Founder
              </h3>
              <blockquote className="mt-5 text-base leading-relaxed font-medium text-slate-100 italic sm:text-xl">
                &ldquo;At Vantex Capital, our journey began with a simple vision: to explore the
                possibilities of modern financial markets and embrace the opportunities created by
                technological advancement. Since 2018, our commitment has been to innovation,
                continuous development, and responsible participation in global trading.&rdquo;
              </blockquote>
              <div className="mt-6">
                <p className="text-base font-bold text-white">Smith Jones</p>
                <p className="text-xs font-medium text-emerald-400">
                  Founder, Vantex Capital · New Zealand
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-emerald-900/60 bg-[#050d0a] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <span className="text-lg font-extrabold tracking-wide text-white">
                VANTEX <span className="text-[#d4af37]">CAPITAL</span>
              </span>
              <p className="mt-1 text-xs text-slate-400">
                Established 2018 · New Zealand · Cryptocurrency & Financial Trading
              </p>
            </div>
            <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-400">
              <a href="#packages" className="hover:text-[#f3d77c]">
                Investment Packages
              </a>
              <a href="#calculator" className="hover:text-[#f3d77c]">
                Calculator
              </a>
              <a href="#referral-program" className="hover:text-[#f3d77c]">
                Referral Bonus
              </a>
              <a href="#about" className="hover:text-[#f3d77c]">
                About Us
              </a>
              <button type="button" onClick={onOpenDashboard} className="hover:text-[#f3d77c]">
                Investor Portal
              </button>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-emerald-950 bg-[#081510] p-4 text-[11px] leading-relaxed text-slate-400">
            <strong className="text-slate-300">Risk Disclosure:</strong> Trading cryptocurrencies
            and financial instruments carries a high level of risk and may not be suitable for all
            investors. Market performance is variable and past or projected performance is not
            indicative of future results. Investors should carefully assess their financial
            objectives and risk tolerance before participating.
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} Vantex Capital. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
