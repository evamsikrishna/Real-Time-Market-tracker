import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMarketStore } from '../store/marketStore';
import { Alert } from '../types/market';
import { formatINR } from '../utils/formatters';
import { Trash2, AlertTriangle, CheckCircle, Zap } from 'lucide-react';
import { API_BASE } from '../config/api';
import { useToast } from './ToastStack';

export const AlertList: React.FC = () => {
  const [tab, setTab] = useState<'active' | 'triggered'>('active');
  const activeAlerts = useMarketStore((s) => s.dashboard?.activeAlerts ?? []);
  const triggeredAlerts = useMarketStore((s) => s.dashboard?.recentTriggeredAlerts ?? []);
  const removeAlert = useMarketStore((s) => s.removeAlert);
  const simulateTrigger = useMarketStore((s) => s.simulateTriggerAlert);
  const { addToast } = useToast();

  const handleDelete = async (id: number, symbol: string) => {
    try {
      await fetch(`${API_BASE}/api/alerts/${id}`, { method: 'DELETE' });
    } catch (e) {}
    removeAlert(id);
    addToast('info', `Alert for ${symbol} cancelled.`);
  };

  const handleSimulate = () => {
    simulateTrigger();
    addToast('warning', `Simulated alert trigger dispatched!`);
  };

  const currentList = tab === 'active' ? activeAlerts : triggeredAlerts;

  return (
    <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/10 shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="flex p-1 rounded-xl bg-slate-900/90 border border-white/10 text-xs font-bold">
            <button
              onClick={() => setTab('active')}
              className={`px-3 py-1 rounded-lg transition-all ${
                tab === 'active'
                  ? 'bg-sky-500 text-white shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Active ({activeAlerts.length})
            </button>
            <button
              onClick={() => setTab('triggered')}
              className={`px-3 py-1 rounded-lg transition-all ${
                tab === 'triggered'
                  ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Triggered ({triggeredAlerts.length})
            </button>
          </div>
        </div>

        {tab === 'active' && activeAlerts.length > 0 && (
          <button
            onClick={handleSimulate}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/20 transition-colors shadow-sm"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Simulate Trigger</span>
          </button>
        )}
      </div>

      <div className="space-y-3 min-h-[160px]">
        <AnimatePresence mode="popLayout">
          {currentList.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-10 text-center text-xs text-slate-400"
            >
              {tab === 'active' ? 'No active price alerts set.' : 'No triggered alerts yet.'}
            </motion.div>
          ) : (
            currentList.map((alert: Alert) => {
              const distance = alert.distancePercent || 0;
              const isClose = distance <= 2.0;

              // Progress ring calculation (closer = higher percentage fill)
              // 0% distance = 100% closeness, >=5% distance = 0% closeness
              const closenessPercent = Math.max(0, Math.min(100, (1 - distance / 5) * 100));
              const radius = 14;
              const circumference = 2 * Math.PI * radius;
              const strokeOffset = circumference - (circumference * (closenessPercent / 100));

              return (
                <motion.div
                  key={alert.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`p-3.5 rounded-xl border relative transition-all ${
                    isClose && alert.status === 'ACTIVE'
                      ? 'bg-amber-500/10 border-amber-500/50 shadow-[0_0_25px_rgba(251,191,36,0.2)]'
                      : alert.status === 'TRIGGERED'
                      ? 'bg-emerald-500/5 border-emerald-500/30'
                      : 'bg-white/[0.02] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Closeness progress ring for active alerts */}
                      {alert.status === 'ACTIVE' && (
                        <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                          <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <circle
                              cx="18"
                              cy="18"
                              r={radius}
                              fill="none"
                              stroke="rgba(255,255,255,0.08)"
                              strokeWidth="3"
                            />
                            <motion.circle
                              cx="18"
                              cy="18"
                              r={radius}
                              fill="none"
                              stroke={isClose ? '#fbbf24' : '#38bdf8'}
                              strokeWidth="3"
                              strokeDasharray={circumference}
                              strokeDashoffset={strokeOffset}
                              strokeLinecap="round"
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                          </svg>
                          <span className="absolute text-[9px] font-mono font-bold text-slate-300">
                            {Math.round(closenessPercent)}%
                          </span>
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">{alert.symbol}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              alert.condition === 'ABOVE'
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-rose-500/15 text-rose-400'
                            }`}
                          >
                            {alert.condition} {formatINR(alert.targetPrice)}
                          </span>

                          {isClose && alert.status === 'ACTIVE' && (
                            <span className="flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 animate-pulse">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              Near Target!
                            </span>
                          )}
                        </div>

                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                          {alert.currentPrice && (
                            <span>Current: {formatINR(alert.currentPrice)}</span>
                          )}
                          {alert.distancePercent != null && (
                            <span className="font-mono text-slate-300 font-semibold">
                              Distance: {alert.distancePercent.toFixed(2)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {alert.status === 'ACTIVE' ? (
                      <button
                        onClick={() => handleDelete(alert.id, alert.symbol)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Cancel Alert"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>Triggered</span>
                      </div>
                    )}
                  </div>

                  {/* Recommendation action for triggered alert */}
                  {alert.recommendationAction && (
                    <div className="mt-2.5 pt-2 border-t border-white/5 text-xs text-slate-300">
                      <span className="font-bold text-emerald-400 uppercase mr-1">
                        [{alert.recommendationAction.replace('_', ' ')}]
                      </span>
                      {alert.recommendationText}
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
