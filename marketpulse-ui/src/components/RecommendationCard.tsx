import React from 'react';
import { motion } from 'framer-motion';
import { ActionType } from '../types/market';
import { TrendingUp, Clock, AlertOctagon, PauseCircle, ShieldAlert } from 'lucide-react';

interface RecommendationCardProps {
  action: ActionType;
  confidenceScore?: number; // 0..100
  reasons?: string[];
  symbol?: string;
  className?: string;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  action = 'BUY_NOW',
  confidenceScore = 84,
  reasons = [
    'RSI (14) at 64 indicates robust upward momentum without being overbought.',
    'Price crossed above 20-day SMA with a strong institutional volume spike.',
    'Macro sentiment remains supportive with positive index market breadth.',
  ],
  symbol = 'GOLD',
  className = '',
}) => {
  const getActionConfig = (act: ActionType) => {
    switch (act) {
      case 'BUY_NOW':
        return {
          title: 'BUY NOW',
          textColor: 'text-emerald-400',
          bgGradient: 'from-emerald-500/20 via-emerald-500/5 to-transparent',
          border: 'border-emerald-500/40',
          ringColor: '#10b981',
          icon: <TrendingUp className="w-5 h-5 text-emerald-400" />,
        };
      case 'SELL_NOW':
        return {
          title: 'SELL NOW',
          textColor: 'text-rose-400',
          bgGradient: 'from-rose-500/20 via-rose-500/5 to-transparent',
          border: 'border-rose-500/40',
          ringColor: '#f43f5e',
          icon: <AlertOctagon className="w-5 h-5 text-rose-400" />,
        };
      case 'WAIT':
        return {
          title: 'WAIT',
          textColor: 'text-amber-400',
          bgGradient: 'from-amber-500/20 via-amber-500/5 to-transparent',
          border: 'border-amber-500/40',
          ringColor: '#fbbf24',
          icon: <Clock className="w-5 h-5 text-amber-400" />,
        };
      case 'HOLD':
      default:
        return {
          title: 'HOLD',
          textColor: 'text-sky-400',
          bgGradient: 'from-sky-500/20 via-sky-500/5 to-transparent',
          border: 'border-sky-500/40',
          ringColor: '#38bdf8',
          icon: <PauseCircle className="w-5 h-5 text-sky-400" />,
        };
    }
  };

  const config = getActionConfig(action);
  const strokeDash = 2 * Math.PI * 26; // r=26
  const dashOffset = strokeDash - (strokeDash * (confidenceScore / 100));

  return (
    <div className={`rounded-2xl bg-gradient-to-br ${config.bgGradient} border ${config.border} p-5 backdrop-blur-xl relative overflow-hidden ${className}`}>
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          {config.icon}
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              AI Recommendation for {symbol}
            </span>
            <div className={`text-xl font-black tracking-tight ${config.textColor}`}>
              {config.title}
            </div>
          </div>
        </div>

        {/* Animated Confidence Ring */}
        <div className="flex items-center gap-2">
          <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 60 60">
              <circle
                cx="30"
                cy="30"
                r="26"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="4"
              />
              <motion.circle
                cx="30"
                cy="30"
                r="26"
                fill="none"
                stroke={config.ringColor}
                strokeWidth="4"
                strokeDasharray={strokeDash}
                initial={{ strokeDashoffset: strokeDash }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute font-mono text-[11px] font-extrabold text-white">
              {confidenceScore}%
            </span>
          </div>
        </div>
      </div>

      {/* Reasons line by line with staggered entrance */}
      <div className="mt-4 space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Key Technical Factors:
        </span>
        {reasons.map((reason, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 * i, duration: 0.3 }}
            className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white/40 mt-1.5 shrink-0" />
            <span>{reason}</span>
          </motion.div>
        ))}
      </div>

      {/* Mandatory Regulatory / Educational Disclaimer */}
      <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-1.5 text-[10px] text-slate-400">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>Educational insight, not financial advice.</span>
      </div>
    </div>
  );
};
