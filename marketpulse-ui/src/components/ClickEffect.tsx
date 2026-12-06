import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type ShockwaveColor = 'emerald' | 'rose' | 'amber' | 'slate' | 'violet' | 'sky' | 'indigo';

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

export const COLOR_MAP: Record<ShockwaveColor, { hex: string; glow: string }> = {
  emerald: { hex: '#10b981', glow: 'rgba(16, 185, 129, 0.45)' },
  rose: { hex: '#f43f5e', glow: 'rgba(244, 63, 94, 0.45)' },
  amber: { hex: '#fbbf24', glow: 'rgba(251, 191, 36, 0.45)' },
  slate: { hex: '#cbd5e1', glow: 'rgba(203, 213, 225, 0.45)' },
  violet: { hex: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.45)' },
  sky: { hex: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)' },
  indigo: { hex: '#818cf8', glow: 'rgba(129, 140, 248, 0.45)' },
};

interface ShockwaveCardProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: ShockwaveColor;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  bounceScale?: number;
}

export const ShockwaveCard = React.forwardRef<HTMLDivElement, ShockwaveCardProps>(({
  color = 'sky',
  children,
  className = '',
  onClick,
  bounceScale = 0.985,
  style,
  ...rest
}, forwardedRef) => {
  const localRef = useRef<HTMLDivElement>(null);
  const containerRef = (forwardedRef as React.RefObject<HTMLDivElement>) || localRef;

  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const [particles, setParticles] = useState<ParticleItem[]>([]);
  const [isBouncing, setIsBouncing] = useState(false);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = containerRef.current || e.currentTarget;
      if (!el) {
        if (onClick) onClick(e);
        return;
      }

      const rect = el.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const themeConfig = COLOR_MAP[color] || COLOR_MAP.sky;
      const id = Date.now() + Math.random();

      // Trigger card bounce and border glow
      setIsBouncing(true);
      setTimeout(() => setIsBouncing(false), 550);

      // Create expanding shockwave ripple
      setRipples((prev) => [...prev, { id, x: clickX, y: clickY, colorHex: themeConfig.hex }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);

      // Create outward shooting burst particles
      if (!prefersReducedMotion) {
        const particleCount = 12;
        const newParticles: ParticleItem[] = [];

        for (let i = 0; i < particleCount; i++) {
          const angle = (i * (2 * Math.PI)) / particleCount + (Math.random() - 0.5) * 0.4;
          const distance = 45 + Math.random() * 55;
          newParticles.push({
            id: id + i,
            x: clickX,
            y: clickY,
            vx: Math.cos(angle) * distance,
            vy: Math.sin(angle) * distance,
            size: 3 + Math.random() * 4,
            colorHex: themeConfig.hex,
          });
        }

        setParticles((prev) => [...prev, ...newParticles]);
        setTimeout(() => {
          setParticles((prev) => prev.filter((p) => p.id < id || p.id >= id + particleCount));
        }, 550);
      }

      if (onClick) onClick(e);
    },
    [color, onClick, containerRef]
  );

  const themeConfig = COLOR_MAP[color] || COLOR_MAP.sky;

  return (
    <motion.div
      ref={containerRef}
      onClick={handleClick}
      animate={{
        scale: isBouncing ? [1, bounceScale, 1.01, 1] : 1,
      }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      style={{
        ...style,
        boxShadow: isBouncing ? `0 0 32px ${themeConfig.glow}` : undefined,
        borderColor: isBouncing ? themeConfig.hex : undefined,
      }}
      className={`relative transition-colors duration-300 ${className}`}
      {...(rest as any)}
    >
      {/* Shockwave Ripples & Particles Container */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[inherit] z-10">
        <AnimatePresence>
          {ripples.map((ripple) => (
            <motion.span
              key={ripple.id}
              initial={{ scale: 0, opacity: 0.85 }}
              animate={{ scale: 3.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              style={{
                left: ripple.x,
                top: ripple.y,
                borderColor: ripple.colorHex,
                background: `radial-gradient(circle, ${ripple.colorHex}22 0%, ${ripple.colorHex}00 70%)`,
                boxShadow: `0 0 20px ${ripple.colorHex}`,
              }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border-2 z-20"
            />
          ))}
        </AnimatePresence>

        {/* Outward Shooting Particles */}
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
                boxShadow: `0 0 8px ${p.colorHex}`,
              }}
              className="pointer-events-none absolute rounded-full -translate-x-1/2 -translate-y-1/2 z-30"
            />
          ))}
        </AnimatePresence>
      </div>

      {children}
    </motion.div>
  );
});

ShockwaveCard.displayName = 'ShockwaveCard';
