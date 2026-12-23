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
  Gift,
  Globe2,
  Headphones,
  Layers,
  LineChart,
  Shield,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { AppView, formatNairaCompact } from '../types';
import { Footer } from './Footer';

interface LandingViewProps {
  isSignedIn: boolean;
  onNavigate: (view: AppView) => void;
  onOpenDashboard: () => void;
  onOpenReferrals: () => void;
}

const HERO_CHART_DATA = [
  { month: 'M1', value: 100000 },
  { month: 'M2', value: 112000 },
  { month: 'M3', value: 126500 },
  { month: 'M4', value: 141200 },
  { month: 'M5', value: 158400 },
  { month: 'M6', value: 179600 },
];

export const LandingView: React.FC<LandingViewProps> = ({
  isSignedIn,
  onNavigate,
  onOpenDashboard,
  onOpenReferrals,
}) => {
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
                onClick={() => onNavigate('packages')}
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
                <p className="mt-0.5 text-xs text-slate-400">6 Flexible Tiers</p>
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

      {/* Explore Packages & About Us Feature Cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-[#d4af37]/35 bg-gradient-to-br from-[#12291f] to-[#081611] p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d4af37]/15 px-3 py-1 text-xs font-bold text-[#f3d77c]">
                <Layers className="h-3.5 w-3.5" />
                6 STRUCTURED TIERS
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                Investment Packages & Return Estimator
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Compare Starter (₦15,000), Basic (₦30,000), Growth (₦47,000), Silver (₦100,000),
                Gold (₦500,000), and Platinum (up to ₦2,000,000) tiers and project your portfolio
                horizon with our interactive calculator.
              </p>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={() => onNavigate('packages')}
                className="gold-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg shadow-[#d4af37]/15"
              >
                View All Packages
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-emerald-900/80 bg-[#0b1b15] p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                <Globe2 className="h-3.5 w-3.5" />
                ESTABLISHED 2018 · NEW ZEALAND
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                Our Story, Mission & Core Values
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Founded in 2018 by Smith Jones in New Zealand, Vantex Capital brings research-led
                cryptocurrency and financial trading guided by Transparency, Innovation,
                Professionalism, Integrity, and Responsibility.
              </p>
            </div>
            <div className="mt-7">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-950/70 px-5 py-3 text-sm font-bold text-white transition hover:border-[#d4af37]/60 hover:bg-emerald-900/60"
              >
                Read About Vantex Capital
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Referral Bonus Program */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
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

      <Footer onNavigate={onNavigate} />
    </div>
  );
};
