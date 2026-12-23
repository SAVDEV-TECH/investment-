import React from 'react';
import { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-emerald-900/60 bg-[#050d0a] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="text-left focus:outline-none"
            >
              <span className="text-lg font-extrabold tracking-wide text-white">
                VANTEX <span className="text-[#d4af37]">CAPITAL</span>
              </span>
            </button>
            <p className="mt-1 text-xs text-slate-400">
              Established 2018 · New Zealand · Cryptocurrency & Financial Trading
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="transition hover:text-[#f3d77c]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="transition hover:text-[#f3d77c]"
            >
              Investment Packages
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="transition hover:text-[#f3d77c]"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="transition hover:text-[#f3d77c]"
            >
              Investor Portal
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-emerald-950 bg-[#081510] p-4 text-[11px] leading-relaxed text-slate-400">
          <strong className="text-slate-300">Risk Disclosure:</strong> Trading cryptocurrencies and
          financial instruments carries a high level of risk and may not be suitable for all
          investors. Market performance is variable and past or projected performance is not
          indicative of future results. Investors should carefully assess their financial objectives
          and risk tolerance before participating.
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Vantex Capital. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
