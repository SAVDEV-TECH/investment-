import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Globe2,
  Quote,
  Shield,
  Sparkles,
  Target,
} from 'lucide-react';
import { AppView } from '../types';
import { Footer } from './Footer';

interface AboutPageProps {
  onNavigate: (view: AppView) => void;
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

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="emerald-glow">
      {/* Page Hero */}
      <section className="border-b border-emerald-900/50 bg-[#081611]/70 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <Globe2 className="h-3.5 w-3.5" />
            ESTABLISHED: 2018 | NEW ZEALAND
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            About <span className="gold-gradient-text">Vantex Capital</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            A cryptocurrency and financial trading company built around market research, strategic
            analysis, modern financial technology, and responsible market participation.
          </p>
        </div>
      </section>

      {/* Company Story + Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-emerald-900/80 bg-[#0b1b15] p-8 sm:p-10 lg:col-span-7">
            <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
              Our Heritage
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#f3d77c]">Company Story</h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              <p>
                Vantex Capital is a cryptocurrency and financial trading company established in
                2018 by its founder, <strong className="text-white">Smith Jones</strong>, from New
                Zealand.
              </p>
              <p>
                Founded on a vision of exploring opportunities in the rapidly evolving global
                financial markets, Vantex Capital was created to bring a professional and
                forward-thinking approach to cryptocurrency trading and other financial trading
                platforms.
              </p>
              <p>
                Since its establishment, the company has focused on cryptocurrency markets, digital
                assets, financial technologies, and emerging trading opportunities. Our approach is
                built around market research, strategic analysis, innovation, and responsible
                financial management.
              </p>
              <p>
                At Vantex Capital, we believe that the future of finance is driven by technology,
                knowledge, and global connectivity. We aim to create opportunities for individuals
                and businesses to better understand and participate in the evolving world of
                digital finance.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="flex-1 rounded-3xl border border-emerald-900/80 bg-[#0b1b15] p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-500/15 p-2.5 text-emerald-400">
                  <Target className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">Our Mission</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Our mission is to build a trusted and innovative trading company that embraces
                modern financial technology, explores global market opportunities, and promotes
                transparency, professionalism, and responsible trading practices.
              </p>
            </div>

            <div className="flex-1 rounded-3xl border border-[#d4af37]/35 bg-[#0b1b15] p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#d4af37]/15 p-2.5 text-[#f3d77c]">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">Our Vision</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                To become a globally recognized name in cryptocurrency and financial trading by
                combining innovation, expertise, and responsible business practices.
              </p>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="mt-16">
          <div className="text-center">
            <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
              What Guides Us
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              Our Core Values
            </h2>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="rounded-2xl border border-emerald-900/80 bg-[#0b1b15] p-6"
              >
                <div className="inline-flex rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                  <val.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{val.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{val.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Founder Message */}
        <div className="mt-16 rounded-3xl border border-[#d4af37]/35 bg-gradient-to-r from-[#0e221a] via-[#0b1c15] to-[#0e221a] p-8 sm:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <Quote className="mx-auto h-10 w-10 text-[#d4af37]/70" />
            <h2 className="mt-3 text-sm font-bold tracking-widest text-[#f3d77c] uppercase">
              A Message From Our Founder
            </h2>
            <blockquote className="mt-6 text-base leading-relaxed font-medium text-slate-100 italic sm:text-xl">
              &ldquo;At Vantex Capital, our journey began with a simple vision: to explore the
              possibilities of modern financial markets and embrace the opportunities created by
              technological advancement. Since 2018, our commitment has been to innovation,
              continuous development, and responsible participation in global trading.&rdquo;
            </blockquote>
            <div className="mt-7">
              <p className="text-lg font-bold text-white">Smith Jones</p>
              <p className="text-xs font-medium text-emerald-400">
                Founder, Vantex Capital · New Zealand
              </p>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-3xl border border-emerald-900/80 bg-[#081611] p-8 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="text-xl font-extrabold text-white">
              Ready to Participate in Global Digital Markets?
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Compare our 6 Naira investment packages or open your investor portal today.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="gold-button inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg shadow-[#d4af37]/15"
            >
              View Packages
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="rounded-xl border border-emerald-700 bg-emerald-950/60 px-5 py-3 text-sm font-semibold text-white hover:border-emerald-500"
            >
              Investor Portal
            </button>
          </div>
        </div>
      </section>

      <Footer onNavigate={onNavigate} />
    </div>
  );
};
