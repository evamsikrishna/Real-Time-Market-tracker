import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { Search, X, ArrowRight } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export const CommandPalette: React.FC = () => {
  const isOpen = useMarketStore((s) => s.isCommandPaletteOpen);
  const setIsOpen = useMarketStore((s) => s.setIsCommandPaletteOpen);
  const quotes = useMarketStore((s) => s.dashboard.quotes);
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol);
  const setActiveTab = useMarketStore((s) => s.setActiveTab);
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const filteredQuotes = quotes.filter(
    (q) =>
      q.symbol.toLowerCase().includes(query.toLowerCase()) ||
      (q.displayName && q.displayName.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          className="w-full max-w-lg rounded-2xl bg-[#0c1220] border border-white/10 shadow-2xl overflow-hidden"
        >
          {/* Search bar input */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/5">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              autoFocus
              type="text"
              placeholder="Search Gold, Silver, Stocks, or type 'alert'..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick actions list */}
          <div className="max-h-80 overflow-y-auto p-2 space-y-1">
            <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick Navigation
            </div>

            <button
              onClick={() => {
                setActiveTab('alerts');
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] text-xs font-semibold text-slate-200 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400">⚡</span>
                <span>Open Price Alerts</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              onClick={() => {
                setActiveTab('briefing');
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] text-xs font-semibold text-slate-200 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">📰</span>
                <span>View Today's AI Briefing</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <div className="px-3 pt-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Market Assets
            </div>

            {filteredQuotes.map((q) => (
              <button
                key={q.symbol}
                onClick={() => {
                  setSelectedSymbol(q.symbol);
                  setActiveTab('dashboard');
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/[0.04] text-xs font-semibold text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{q.displayName || q.symbol}</span>
                  <span className="text-[11px] text-slate-400 font-mono">({q.symbol})</span>
                </div>
                <span className="font-mono text-slate-300">
                  {q.inrPrice ? formatINR(q.inrPrice) : formatINR(q.price)}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
