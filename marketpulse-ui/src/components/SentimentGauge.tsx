import React from 'react';
import { motion } from 'framer-motion';

interface SentimentGaugeProps {
  score: number; // -100 to +100
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export const SentimentGauge: React.FC<SentimentGaugeProps> = ({ score, sentiment }) => {
  // Map -100..+100 to angle -90deg..+90deg
  const clampedScore = Math.max(-100, Math.min(100, score));
  const angle = (clampedScore / 100) * 80; // needle angle

  const sentimentColor =
    score > 15 ? 'text-emerald-400' : score < -15 ? 'text-rose-400' : 'text-amber-400';

  return (
    <div className="flex flex-col items-center justify-center p-3">
      <div className="relative w-44 h-24 overflow-hidden flex items-end justify-center">
        {/* Background Arc */}
        <svg viewBox="0 0 200 100" className="w-full h-full">
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </svg>

        {/* Animated Needle */}
        <motion.div
          className="absolute bottom-0 w-1.5 h-20 bg-white origin-bottom rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]"
          initial={{ rotate: 0 }}
          animate={{ rotate: angle }}
          transition={{ type: 'spring', stiffness: 60, damping: 15 }}
          style={{ transformOrigin: '50% 100%' }}
        />

        {/* Pivot Center Pin */}
        <div className="absolute bottom-[-6px] w-6 h-6 rounded-full bg-slate-900 border-2 border-white shadow-lg z-10" />
      </div>

      <div className="mt-2 text-center">
        <span className={`text-base font-extrabold uppercase tracking-wider ${sentimentColor}`}>
          {sentiment}
        </span>
        <span className="text-xs font-mono text-slate-400 ml-2">
          ({score >= 0 ? '+' : ''}{score})
        </span>
      </div>
    </div>
  );
};
