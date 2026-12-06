import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { formatINR } from '../utils/formatters';
import { RecommendationCard } from './RecommendationCard';
import { PartyPopper, X } from 'lucide-react';

export const TriggerModal: React.FC = () => {
  const triggerAlert = useMarketStore((s) => s.triggerModalAlert);
  const setTriggerAlert = useMarketStore((s) => s.setTriggerModalAlert);

  useEffect(() => {
    if (triggerAlert) {
      // Fire vibrant celebration confetti burst (Emerald-heavy for BUY recommendations)
      try {
        const isBuy = triggerAlert.recommendationAction === 'BUY_NOW';
        const colors = isBuy
          ? ['#10b981', '#34d399', '#059669', '#fbbf24', '#38bdf8']
          : ['#38bdf8', '#fbbf24', '#818cf8', '#ffffff'];

        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.55 },
          colors,
          ticks: 250,
          gravity: 0.9,
          scalar: 1.1,
        });
      } catch (e) {
        // graceful confetti fallback
      }
    }
  }, [triggerAlert]);

  if (!triggerAlert) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 25 }}
          transition={{ type: 'spring', damping: 20, stiffness: 120 }}
          className="relative w-full max-w-lg rounded-3xl bg-[#0b101d] border border-amber-500/50 p-6 sm:p-7 shadow-[0_0_60px_rgba(251,191,36,0.25)]"
        >
          {/* Close button */}
          <button
            onClick={() => setTriggerAlert(null)}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon Header */}
          <div className="flex items-center gap-3.5 mb-5">
            <div className="p-3.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-inner">
              <PartyPopper className="w-7 h-7 animate-bounce" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 block">
                Target Reached • Live Execution
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {triggerAlert.symbol} Triggered!
              </h3>
            </div>
          </div>

          {/* Trigger Details Pill Box */}
          <div className="space-y-2.5 p-4 rounded-2xl bg-white/[0.03] border border-white/5 mb-5">
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-slate-400">Trigger Target:</span>
              <span className="font-bold text-white uppercase">
                {triggerAlert.condition} {formatINR(triggerAlert.targetPrice)}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-slate-400">Execution Spot:</span>
              <span className="font-mono font-bold text-emerald-400 text-sm sm:text-base">
                {formatINR(triggerAlert.triggeredPrice || triggerAlert.targetPrice)}
              </span>
            </div>
          </div>

          {/* Full AI Recommendation Card */}
          <RecommendationCard
            action={triggerAlert.recommendationAction || 'BUY_NOW'}
            confidenceScore={88}
            symbol={triggerAlert.symbol}
            reasons={[
              `Price cleanly crossed ${triggerAlert.condition} target of ${formatINR(triggerAlert.targetPrice)}.`,
              'Short-term 5-day moving average continues upward trajectory.',
              triggerAlert.recommendationText || 'Technical momentum suggests continuation toward next resistance band.',
            ]}
          />

          <div className="mt-5">
            <button
              onClick={() => setTriggerAlert(null)}
              className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:brightness-110 transition-all shadow-lg"
            >
              Acknowledge & Save
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
