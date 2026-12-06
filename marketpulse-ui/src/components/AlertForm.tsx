import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { API_BASE } from '../config/api';
import { AlertCondition, Alert } from '../types/market';
import { Bell, Check, Loader2, AlertCircle } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { useToast } from './ToastStack';

export const AlertForm: React.FC = () => {
  const quotes = useMarketStore((s) => s.dashboard.quotes);
  const addAlert = useMarketStore((s) => s.addAlert);
  const { addToast } = useToast();

  const [symbol, setSymbol] = useState('GC=F');
  const [condition, setCondition] = useState<AlertCondition>('ABOVE');
  const [targetPrice, setTargetPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const currentQuote = quotes.find((q) => q.symbol === symbol);
  const currentRefPrice = currentQuote?.inrPrice || currentQuote?.price || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetPrice);

    if (isNaN(target) || target <= 0) {
      setHasError(true);
      setErrorMessage('Please enter a valid target price greater than 0.');
      return;
    }

    setHasError(false);
    setIsSubmitting(true);

    try {
      // Attempt backend POST /api/alerts
      const res = await fetch(`${API_BASE}/api/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol,
          condition,
          targetPrice: target,
        }),
      });

      if (res.ok) {
        const saved = await res.json();
        addAlert(saved);
        addToast('success', `Alert set for ${symbol} ${condition} ₹${target.toLocaleString('en-IN')}`);
      } else {
        // Fallback to local store with calculated distance
        const localAlert: Alert = {
          id: Date.now(),
          symbol,
          condition,
          targetPrice: target,
          currentPriceAtCreation: currentRefPrice,
          currentPrice: currentRefPrice,
          distancePercent: currentRefPrice > 0 ? Number((Math.abs(target - currentRefPrice) / currentRefPrice * 100).toFixed(2)) : 0,
          unit: currentQuote?.inrUnit || 'INR',
          status: 'ACTIVE',
          createdAt: new Date().toISOString(),
        };
        addAlert(localAlert);
        addToast('success', `Alert active: ${symbol} ${condition} ₹${target.toLocaleString('en-IN')}`);
      }

      setIsSuccess(true);
      setTargetPrice('');
      setTimeout(() => setIsSuccess(false), 2400);
    } catch (err) {
      // Local fallback
      const localAlert: Alert = {
        id: Date.now(),
        symbol,
        condition,
        targetPrice: target,
        currentPriceAtCreation: currentRefPrice,
        currentPrice: currentRefPrice,
        distancePercent: currentRefPrice > 0 ? Number((Math.abs(target - currentRefPrice) / currentRefPrice * 100).toFixed(2)) : 0,
        unit: currentQuote?.inrUnit || 'INR',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };
      addAlert(localAlert);
      addToast('success', `Alert active: ${symbol} ${condition} ₹${target.toLocaleString('en-IN')}`);
      setIsSuccess(true);
      setTargetPrice('');
      setTimeout(() => setIsSuccess(false), 2400);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/10 shadow-xl">
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Create Price Alert</h3>
          <p className="text-xs text-slate-400">Real-time triggers with instant AI recommendation analysis</p>
        </div>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        animate={hasError ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
        transition={{ duration: 0.45 }}
        className="space-y-4"
      >
        {/* Asset Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">Asset</label>
          <select
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400 transition-colors"
          >
            {quotes.map((q) => (
              <option key={q.symbol} value={q.symbol}>
                {q.displayName || q.symbol} ({q.symbol})
              </option>
            ))}
          </select>
        </div>

        {/* Condition Toggle: Sliding Pill */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">Condition</label>
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-900/90 border border-white/10 relative">
            <button
              type="button"
              onClick={() => setCondition('ABOVE')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                condition === 'ABOVE'
                  ? 'bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Crosses ABOVE
            </button>
            <button
              type="button"
              onClick={() => setCondition('BELOW')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                condition === 'BELOW'
                  ? 'bg-rose-500 text-white shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Falls BELOW
            </button>
          </div>
        </div>

        {/* Target Price Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-400">Target Price (INR)</label>
            <span className="text-[11px] text-slate-400 font-mono">
              Current: {formatINR(currentRefPrice)}
            </span>
          </div>

          <div className="relative">
            <input
              type="number"
              step="any"
              placeholder="e.g. 132000"
              value={targetPrice}
              onChange={(e) => {
                setTargetPrice(e.target.value);
                setHasError(false);
              }}
              className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-sky-400 transition-colors"
            />
          </div>

          {hasError && (
            <p className="mt-1.5 text-xs text-rose-400 flex items-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>{errorMessage}</span>
            </p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full relative overflow-hidden py-2.5 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg hover:from-sky-400 hover:to-blue-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <AnimatePresence mode="wait">
            {isSubmitting ? (
              <motion.div
                key="submitting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registering Alert...</span>
              </motion.div>
            ) : isSuccess ? (
              <motion.div
                key="success"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex items-center gap-2 text-emerald-200"
              >
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Alert Created Successfully!</span>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Bell className="w-4 h-4" />
                <span>Set Price Alert</span>
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </motion.form>
    </div>
  );
};
