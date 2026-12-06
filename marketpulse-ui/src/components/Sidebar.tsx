import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  TrendingUp,
  Zap,
  Bell,
  BarChart3,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Radio,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'prices', label: 'Prices', icon: TrendingUp },
  { id: 'briefing', label: 'Market Pulse', icon: Zap },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'stocks', label: 'Stocks', icon: BarChart3 },
  { id: 'insights', label: 'Insights', icon: Sparkles },
];

interface SidebarProps {
  activeSection: string;
  onSectionClick: (id: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  activeAlertCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSectionClick,
  isCollapsed,
  setIsCollapsed,
  activeAlertCount = 0,
}) => {
  return (
    <aside
      className={`hidden md:flex flex-col fixed top-0 left-0 bottom-0 z-40 bg-[#090d16]/95 backdrop-blur-2xl border-r border-white/5 transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-[76px]' : 'w-[240px]'
      }`}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center px-4 border-b border-white/5 justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-600 to-amber-400 p-0.5 shrink-0 shadow-lg shadow-sky-500/20">
            <div className="w-full h-full bg-[#07090e] rounded-2xl flex items-center justify-center font-black text-xl text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-amber-300">
              M
            </div>
          </div>
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col truncate"
            >
              <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                <span>MarketPulse</span>
                <span className="text-sky-400">AI</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 font-semibold tracking-wider">
                FINTECH PRO v2.0
              </span>
            </motion.div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSectionClick(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={`w-full relative flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-sm font-bold transition-all group ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {/* Active sliding highlight indicator */}
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-sky-500/20 via-sky-500/10 to-transparent border border-sky-500/40 shadow-[0_0_20px_rgba(56,189,248,0.2)]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}

              <Icon
                className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 relative z-10 ${
                  isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />

              {!isCollapsed && (
                <span className="relative z-10 truncate tracking-tight">{item.label}</span>
              )}

              {/* Badges */}
              {!isCollapsed && item.id === 'alerts' && activeAlertCount > 0 && (
                <span className="relative z-10 ml-auto px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {activeAlertCount}
                </span>
              )}

              {!isCollapsed && item.id === 'briefing' && (
                <span className="relative z-10 ml-auto px-1.5 py-0.5 rounded text-[9px] font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer Live Status */}
      <div className="p-3.5 border-t border-white/5">
        <div
          className={`flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/[0.02] border border-white/5 ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <div className="relative flex items-center justify-center shrink-0">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                <span>Real-Time Engine</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </span>
              <span className="text-[10px] font-mono text-slate-400">Stream 3s Active</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
