import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { formatINR, formatPercent } from '../utils/formatters';
import { TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';

export const StocksTable: React.FC = () => {
  const quotes = useMarketStore((s) => s.dashboard?.quotes ?? []);
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol);
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const [sortField, setSortField] = useState<'name' | 'price' | 'change'>('change');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const stockQuotes = quotes.filter((q) => q && (q.assetType === 'STOCK' || q.symbol?.endsWith('.NS')));

  const sorted = [...stockQuotes].sort((a, b) => {
    const factor = sortOrder === 'asc' ? 1 : -1;
    if (sortField === 'name') {
      return factor * (a.displayName || a.symbol).localeCompare(b.displayName || b.symbol);
    }
    if (sortField === 'price') {
      return factor * ((a.price || 0) - (b.price || 0));
    }
    return factor * ((a.changePercent || 0) - (b.changePercent || 0));
  });

  const toggleSort = (field: 'name' | 'price' | 'change') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
      <div className="p-5 sm:p-6 border-b border-white/5 flex flex-wrap items-center justify-between gap-3 bg-white/[0.01]">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Tracked Blue-Chips Directory</h3>
          <p className="text-xs text-slate-400">Click any row to display live technical chart & telemetry</p>
        </div>
        <div className="text-xs font-mono px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-slate-300">
          {stockQuotes.length} Stocks Monitored
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-white/[0.02]">
              <th className="py-4 px-5 cursor-pointer hover:text-white transition-colors" onClick={() => toggleSort('name')}>
                <div className="flex items-center gap-1.5">
                  <span>Asset</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-4 px-5 cursor-pointer hover:text-white transition-colors" onClick={() => toggleSort('price')}>
                <div className="flex items-center gap-1.5">
                  <span>Price (INR)</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-4 px-5 cursor-pointer hover:text-white transition-colors" onClick={() => toggleSort('change')}>
                <div className="flex items-center gap-1.5">
                  <span>24h Change</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-4 px-5">Previous Close</th>
              <th className="py-4 px-5">Feed Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {sorted.map((stock) => {
              const isUp = (stock.changePercent || 0) >= 0;
              const isSelected = selectedSymbol === stock.symbol;

              return (
                <motion.tr
                  key={stock.symbol}
                  layout
                  onClick={() => setSelectedSymbol(stock.symbol)}
                  className={`cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-sky-500/15 border-l-4 border-l-sky-400'
                      : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <td className="py-4 px-5">
                    <div className="font-bold text-slate-100 text-sm sm:text-base">{stock.displayName || stock.symbol}</div>
                    <div className="text-xs font-mono text-slate-400 font-semibold">{stock.symbol}</div>
                  </td>
                  <td className="py-4 px-5 font-mono font-bold text-white text-sm sm:text-base">
                    {formatINR(stock.price)}
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        isUp ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {formatPercent(stock.changePercent)}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono text-slate-400 text-xs sm:text-sm">
                    {formatINR(stock.previousClose)}
                  </td>
                  <td className="py-4 px-5 text-xs">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      Live Feed
                    </span>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
