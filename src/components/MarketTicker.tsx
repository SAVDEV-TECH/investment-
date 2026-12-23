import React from 'react';
import { Activity, TrendingDown, TrendingUp } from 'lucide-react';
import { MarketTickerItem } from '../types';

interface MarketTickerProps {
  items: MarketTickerItem[];
  source: string;
}

export const MarketTicker: React.FC<MarketTickerProps> = ({ items, source }) => {
  if (!items.length) return null;

  return (
    <div className="border-b border-emerald-900/60 bg-[#040c09]">
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-1.5 border-r border-emerald-900/70 pr-4">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <Activity className="h-3.5 w-3.5 text-[#d4af37]" />
          <span className="font-semibold tracking-wider text-slate-300 uppercase">
            {source === 'live' ? 'Live Markets' : 'Market Desk'}
          </span>
        </div>

        <div className="flex items-center gap-6">
          {items.map((item) => {
            const positive = item.change24h >= 0;
            const formattedPrice =
              item.currency === 'NGN'
                ? `₦${item.price.toLocaleString('en-NG')}`
                : `$${item.price.toLocaleString('en-US', {
                    minimumFractionDigits: item.price < 10 ? 2 : 0,
                    maximumFractionDigits: item.price < 10 ? 2 : 2,
                  })}`;
            return (
              <div key={item.symbol} className="flex shrink-0 items-center gap-2">
                <span className="font-bold text-slate-200">{item.symbol}</span>
                <span className="font-mono-num text-white">{formattedPrice}</span>
                <span
                  className={`font-mono-num inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                    positive ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {positive ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {positive ? '+' : ''}
                  {item.change24h}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
