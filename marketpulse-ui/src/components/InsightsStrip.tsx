import React from 'react';
import { motion } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { Insight } from '../types/market';
import { AlertCircle, Eye, Info, Link2 } from 'lucide-react';

export const InsightsStrip: React.FC = () => {
  const insights = useMarketStore((s) => s.dashboard.insights);

  if (!insights || insights.length === 0) return null;

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'ACTION':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
          icon: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
          chip: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
        };
      case 'WATCH':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
          icon: <Eye className="w-4 h-4 text-amber-400 shrink-0" />,
          chip: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
        };
      default:
        return {
          bg: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
          icon: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
          chip: 'bg-sky-500/20 text-sky-300 border border-sky-500/40',
        };
    }
  };

  return (
    <div className="space-y-2.5 mb-6">
      {insights.map((insight: Insight, idx: number) => {
        const style = getSeverityStyle(insight.severity);
        return (
          <motion.div
            key={`${insight.type}-${idx}`}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.35 }}
            className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-xl ${style.bg}`}
          >
            <div className="flex items-center gap-3">
              {style.icon}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-semibold">{insight.message}</span>
              </div>
            </div>

            {/* Visual connector pulse between Alert and Briefing */}
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              {insight.alertId && (
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-bold border border-white/15">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                  <Link2 className="w-3 h-3 text-amber-300" />
                  <span>Alert & Briefing Overlap</span>
                </div>
              )}
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${style.chip}`}>
                {insight.severity}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
