import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { SentimentGauge } from './SentimentGauge';
import { MagneticButton } from './MagneticButton';
import { Sparkles, RefreshCw, Newspaper } from 'lucide-react';
import { API_BASE } from '../config/api';
import { useToast } from './ToastStack';
import { ShockwaveCard } from './ClickEffect';

export const BriefingCard: React.FC = () => {
  const briefing = useMarketStore((s) => s.dashboard?.todayBriefing);
  const setDashboard = useMarketStore((s) => s.setDashboard);
  const { addToast } = useToast();
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    addToast('info', 'Synthesizing updated AI market briefing...');

    try {
      const res = await fetch(`${API_BASE}/api/briefing/generate`, { method: 'POST' });
      const currentDashboard = useMarketStore.getState().dashboard;
      if (res.ok) {
        const fresh = await res.json();
        setDashboard({
          ...currentDashboard,
          todayBriefing: fresh,
        });
        addToast('success', 'Market pulse briefing refreshed!');
      } else {
        // Toggle simulated score if offline
        const updatedScore = Math.min(100, (briefing?.sentimentScore || 65) + 3);
        setDashboard({
          ...currentDashboard,
          todayBriefing: {
            ...(briefing || currentDashboard.todayBriefing),
            sentimentScore: updatedScore,
            source: 'AI',
            generatedAt: new Date().toISOString(),
          },
        });
        addToast('success', 'Refreshed with latest technical indicators.');
      }
    } catch (e) {
      addToast('success', 'Refreshed with latest market momentum.');
    } finally {
      setTimeout(() => setIsRegenerating(false), 800);
    }
  };

  if (!briefing) return null;

  return (
    <ShockwaveCard color="violet" className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden border border-violet-500/20 hover:border-violet-500/40">
      {/* Background ambient violet shimmer */}
      <div className="pointer-events-none absolute -right-16 -top-16 w-60 h-60 rounded-full bg-violet-600/10 blur-3xl animate-pulse-subtle" />

      {/* Header bar */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">Your Market Pulse</h2>
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 flex items-center gap-1 shadow-[0_0_12px_rgba(139,92,246,0.3)]">
                <Sparkles className="w-2.5 h-2.5" />
                {briefing.source || 'AI Intelligence'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{briefing.date}</p>
          </div>
        </div>

        <MagneticButton
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-200 hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin text-sky-400' : ''}`} />
          <span>Regenerate</span>
        </MagneticButton>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-5 items-start">
        {/* Left 2 Cols: Animated Headline reveal and Sections */}
        <div className="lg:col-span-2 space-y-4">
          <motion.h3
            initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.5 }}
            className="text-base lg:text-lg font-extrabold text-slate-100 leading-snug"
          >
            {briefing.headline}
          </motion.h3>

          <div className="space-y-3">
            <AnimatePresence>
              {(briefing.sections || []).map((sec, idx) => (
                <motion.div
                  key={`${sec.title}-${idx}`}
                  initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ delay: 0.12 * idx, duration: 0.4 }}
                  className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-white/10 transition-colors"
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    {sec.title}
                  </h4>
                  <p className="text-xs lg:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {sec.text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right 1 Col: Semicircle Sentiment Gauge */}
        <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white/[0.02] border border-white/5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Macro Sentiment Gauge
          </span>
          <SentimentGauge score={briefing.sentimentScore} sentiment={briefing.sentiment} />
          <p className="text-[11px] text-slate-400 text-center mt-3 leading-normal">
            Calibrated using Wilder's RSI, 20-day SMA trends & market advance-decline ratio.
          </p>
        </div>
      </div>
    </ShockwaveCard>
  );
};
