import React from 'react';
import { useMarketStore } from '../store/marketStore';
import { formatINR, formatPercent } from '../utils/formatters';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const LiveTicker: React.FC = () => {
  const quotes = useMarketStore((s) => s.dashboard?.quotes ?? []);

  if (!quotes || quotes.length === 0) return null;

  return (
    <div className="relative w-full overflow-hidden border-y border-white/5 bg-slate-950/40 backdrop-blur-md py-2.5">
      {/* Gradient masks for edge fade */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-[#07090e] to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-l from-[#07090e] to-transparent" />

      <div className="animate-marquee flex items-center gap-8">
        {quotes.concat(quotes).map((q, idx) => {
          if (!q) return null;
          const isUp = (q.changePercent || 0) >= 0;
          return (
            <div
              key={`${q.symbol}-${idx}`}
              className="inline-flex items-center gap-2.5 px-3 py-1 rounded-lg bg-white/[0.02] border border-white/[0.04] text-xs font-medium cursor-pointer hover:bg-white/[0.06] transition-colors"
            >
              <span className="text-slate-400 font-semibold">{q.displayName || q.symbol}</span>
              <span className="font-mono text-slate-100 font-bold">
                {q.inrPrice ? formatINR(q.inrPrice) : q.currency === 'USD' ? `$${q.price}` : formatINR(q.price)}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}
              >
                {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {formatPercent(q.changePercent)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
