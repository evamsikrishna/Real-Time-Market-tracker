import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, TrendingUp, Zap, Bell, BarChart3, Sparkles } from 'lucide-react';

interface MobileNavProps {
  activeSection: string;
  onSectionClick: (id: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeSection, onSectionClick }) => {
  const items = [
    { id: 'dashboard', label: 'Dash', icon: LayoutDashboard },
    { id: 'prices', label: 'Prices', icon: TrendingUp },
    { id: 'briefing', label: 'Pulse', icon: Zap },
    { id: 'alerts', label: 'Alerts', icon: Bell },
    { id: 'stocks', label: 'Stocks', icon: BarChart3 },
    { id: 'insights', label: 'Insights', icon: Sparkles },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090d16]/95 backdrop-blur-2xl border-t border-white/10 px-2 py-1.5 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-around">
        {items.map((t) => {
          const Icon = t.icon;
          const isActive = activeSection === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onSectionClick(t.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all ${
                isActive ? 'text-sky-400 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-pill"
                  className="absolute inset-0 rounded-xl bg-sky-500/15 border border-sky-500/30"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <Icon className="w-5 h-5 relative z-10" />
              <span className="text-[10px] tracking-tight relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
