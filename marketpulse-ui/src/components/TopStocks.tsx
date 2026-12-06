import React from 'react';
import { useMarketStore } from '../store/marketStore';
import { formatINR, formatPercent } from '../utils/formatters';
import { TrendingUp, TrendingDown, Flame } from 'lucide-react';
import { ShockwaveCard } from './ClickEffect';

export const TopStocks: React.FC = () => {
  const quotes = useMarketStore((s) => s.dashboard?.quotes ?? []);
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol);

  // Filter stocks only and sort by highest absolute change percent
  const stockQuotes = quotes
    .filter((q) => q && (q.assetType === 'STOCK' || q.symbol?.endsWith('.NS')))
    .sort((a, b) => Math.abs(b.changePercent || 0) - Math.abs(a.changePercent || 0))
    .slice(0, 3);

  if (stockQuotes.length === 0) return null;

  return (
    <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/10 shadow-2xl flex flex-col justify-between h-full">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex-shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">Top Active Movers</h3>
            <p className="text-xs text-slate-400">Leading momentum stocks by volatility &amp; volume today</p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-slate-300 flex-shrink-0">
          Top 3
        </span>
      </div>

      {/* Stacked Vertical Rank Cards (Full-Width Rows) */}
      <div className="flex flex-col gap-4 flex-1 justify-between">
        {stockQuotes.map((stock, idx) => {
          const isUp = (stock.changePercent || 0) >= 0;
          return (
            <ShockwaveCard
              key={stock.symbol}
              color={isUp ? 'emerald' : 'rose'}
              onClick={() => setSelectedSymbol(stock.symbol)}
              className="p-5 sm:p-6 min-h-[130px] rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.05] cursor-pointer transition-all flex flex-col justify-between shadow-lg"
            >
              {/* Top Row: Rank & Symbol Left, Change% Badge Right (Unclipped, whitespace-nowrap, flex-shrink-0) */}
              <div className="flex items-center justify-between gap-3 flex-shrink-0 min-w-0">
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-white/10 border border-white/10 text-white font-mono shadow-sm">
                    #{idx + 1}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {stock.symbol}
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold px-3 py-1 rounded-xl whitespace-nowrap flex-shrink-0 shadow-sm ${
                    isUp
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {isUp ? <TrendingUp className="w-4 h-4 flex-shrink-0" /> : <TrendingDown className="w-4 h-4 flex-shrink-0" />}
                  <span className="whitespace-nowrap">{formatPercent(stock.changePercent)}</span>
                </span>
              </div>

              {/* Stock Name: 20 to 22px bold */}
              <div className="text-[20px] sm:text-[22px] font-bold text-white tracking-tight leading-snug my-1 min-w-0">
                {stock.displayName || stock.symbol}
              </div>

              {/* Price: 28 to 32px bold, tabular numbers, whitespace-nowrap, full value always visible */}
              <div className="text-[28px] sm:text-[32px] font-extrabold text-white tabular-nums font-mono whitespace-nowrap tracking-tight leading-none mb-1">
                {formatINR(stock.price)}
              </div>

              {/* Bottom Row: Volatility / Volume Line & Mini Sparkline */}
              <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-white/5 text-xs text-slate-400 min-w-0">
                <span className="font-medium text-[11px] sm:text-xs text-slate-400 whitespace-nowrap flex-shrink-0">
                  Volatility / Volume
                </span>
                <svg width="72" height="20" className="overflow-visible flex-shrink-0">
                  <path
                    d={isUp ? 'M 0 15 Q 20 18, 38 7 T 72 3' : 'M 0 4 Q 20 4, 38 13 T 72 17'}
                    fill="none"
                    stroke={isUp ? '#10b981' : '#f43f5e'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </ShockwaveCard>
          );
        })}
      </div>
    </div>
  );
};
