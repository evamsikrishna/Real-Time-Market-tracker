import React, { useRef, useState, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { AnimatedNumber } from './AnimatedNumber';
import { formatPercent } from '../utils/formatters';
import { TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { COLOR_MAP, ShockwaveColor } from './ClickEffect';

interface PriceCardProps {
  title: string;
  symbol: string;
  price: number;
  usdSpotPrice?: number;
  changePercent: number;
  unitLabel: string;
  theme: 'gold' | 'silver' | 'currency' | 'nifty';
  sparklineData?: number[];
  onClick?: () => void;
}

interface RippleItem {
  id: number;
  x: number;
  y: number;
  colorHex: string;
}

interface ParticleItem {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colorHex: string;
}

export const PriceCard: React.FC<PriceCardProps> = ({
  title,
  symbol,
  price,
  usdSpotPrice,
  changePercent,
  unitLabel,
  theme,
  sparklineData = [10, 15, 12, 18, 16, 22, 20, 26, 28, 25, 32],
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isUp = changePercent >= 0;

  // 3D Tilt motion values (no white glare)
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['7deg', '-7deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-7deg', '7deg']);

  // Click shockwave & particle burst state
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const [particles, setParticles] = useState<ParticleItem[]>([]);
  const [isBouncing, setIsBouncing] = useState(false);

  const themeToColor: Record<string, ShockwaveColor> = {
    gold: 'amber',
    silver: 'slate',
    currency: 'sky',
    nifty: 'indigo',
  };
  const activeColorKey = themeToColor[theme] || (isUp ? 'emerald' : 'rose');
  const activeThemeConfig = COLOR_MAP[activeColorKey];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) {
        if (onClick) onClick();
        return;
      }

      const rect = cardRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const id = Date.now() + Math.random();
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Card bounce & border glow
      setIsBouncing(true);
      setTimeout(() => setIsBouncing(false), 550);

      // Shockwave ripple
      setRipples((prev) => [...prev, { id, x: clickX, y: clickY, colorHex: activeThemeConfig.hex }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);

      // Particle shoot burst
      if (!prefersReducedMotion) {
        const count = 14;
        const newParticles: ParticleItem[] = [];
        for (let i = 0; i < count; i++) {
          const angle = (i * (2 * Math.PI)) / count + (Math.random() - 0.5) * 0.4;
          const dist = 50 + Math.random() * 60;
          newParticles.push({
            id: id + i,
            x: clickX,
            y: clickY,
            vx: Math.cos(angle) * dist,
            vy: Math.sin(angle) * dist,
            size: 3.5 + Math.random() * 3.5,
            colorHex: activeThemeConfig.hex,
          });
        }
        setParticles((prev) => [...prev, ...newParticles]);
        setTimeout(() => {
          setParticles((prev) => prev.filter((p) => p.id < id || p.id >= id + count));
        }, 550);
      }

      if (onClick) onClick();
    },
    [onClick, activeThemeConfig]
  );

  // Sparkline SVG path generation
  const minVal = Math.min(...sparklineData);
  const maxVal = Math.max(...sparklineData);
  const valRange = maxVal - minVal || 1;
  const width = 160;
  const height = 48;

  const points = sparklineData.map((d, i) => {
    const px = (i / (sparklineData.length - 1)) * width;
    const py = height - ((d - minVal) / valRange) * (height - 12) - 6;
    return `${px},${py}`;
  });
  const pathData = `M ${points.join(' L ')}`;

  // Accent styling based on theme
  const themeStyles = {
    gold: {
      border: 'border-amber-500/30 hover:border-amber-400/60',
      glow: 'shadow-[0_0_35px_rgba(251,191,36,0.12)]',
      gradient: 'from-amber-500/10 via-amber-500/5 to-transparent',
      textAccent: 'text-amber-400',
      stroke: '#fbbf24',
    },
    silver: {
      border: 'border-slate-400/30 hover:border-slate-300/60',
      glow: 'shadow-[0_0_35px_rgba(203,213,225,0.12)]',
      gradient: 'from-slate-400/10 via-slate-400/5 to-transparent',
      textAccent: 'text-slate-300',
      stroke: '#cbd5e1',
    },
    currency: {
      border: 'border-sky-500/30 hover:border-sky-400/60',
      glow: 'shadow-[0_0_35px_rgba(56,189,248,0.12)]',
      gradient: 'from-sky-500/10 via-sky-500/5 to-transparent',
      textAccent: 'text-sky-400',
      stroke: '#38bdf8',
    },
    nifty: {
      border: 'border-indigo-500/30 hover:border-indigo-400/60',
      glow: 'shadow-[0_0_35px_rgba(99,102,241,0.12)]',
      gradient: 'from-indigo-500/10 via-indigo-500/5 to-transparent',
      textAccent: 'text-indigo-400',
      stroke: '#818cf8',
    },
  }[theme];

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      animate={{
        scale: isBouncing ? [1, 0.98, 1.012, 1] : 1,
      }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        boxShadow: isBouncing
          ? `0 0 40px ${activeThemeConfig.glow}`
          : undefined,
        borderColor: isBouncing ? activeThemeConfig.hex : undefined,
      }}
      className={`relative group rounded-3xl bg-[#0c1220]/90 backdrop-blur-2xl border p-6 sm:p-7 cursor-pointer transition-all duration-300 overflow-hidden ${themeStyles.border} ${themeStyles.glow}`}
    >
      {/* Shockwave Ripples from click point */}
      <AnimatePresence>
        {ripples.map((ripple) => (
          <motion.span
            key={ripple.id}
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: 'easeOut' }}
            style={{
              left: ripple.x,
              top: ripple.y,
              borderColor: ripple.colorHex,
              background: `radial-gradient(circle, ${ripple.colorHex}25 0%, ${ripple.colorHex}00 70%)`,
              boxShadow: `0 0 25px ${ripple.colorHex}`,
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-2 z-20"
          />
        ))}
      </AnimatePresence>

      {/* Outward Shooting Burst Particles */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.span
            key={p.id}
            initial={{ x: p.x, y: p.y, scale: 1, opacity: 1 }}
            animate={{
              x: p.x + p.vx,
              y: p.y + p.vy,
              scale: 0,
              opacity: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.colorHex,
              boxShadow: `0 0 10px ${p.colorHex}`,
            }}
            className="pointer-events-none absolute rounded-full -translate-x-1/2 -translate-y-1/2 z-30"
          />
        ))}
      </AnimatePresence>

      {/* Top row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300">{title}</span>
          <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-slate-400 font-mono font-semibold">
            {symbol}
          </span>
        </div>

        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-bold ${
            isUp ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
          }`}
        >
          {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{formatPercent(changePercent)}</span>
        </div>
      </div>

      {/* Price Display (Large 36px to 48px font) */}
      <div className="my-3">
        <div className="text-3xl sm:text-4xl lg:text-[40px] font-black text-white tracking-tight leading-tight">
          <AnimatedNumber value={price} />
        </div>
        <div className="text-xs sm:text-sm text-slate-400 mt-1.5 flex items-center justify-between font-medium">
          <span>{unitLabel}</span>
          {usdSpotPrice && (
            <span className="font-mono text-slate-400 text-xs">Spot: ${usdSpotPrice.toFixed(2)}/oz</span>
          )}
        </div>
      </div>

      {/* Self-drawing Sparkline */}
      <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>5-Day Trajectory</span>
        </div>

        <svg width={width} height={height} className="overflow-visible">
          <motion.path
            d={pathData}
            fill="none"
            stroke={themeStyles.stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </motion.div>
  );
};
