import React, { useEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { formatINR } from '../utils/formatters';

interface AnimatedNumberProps {
  value: number;
  isCurrency?: boolean;
  currencySymbol?: string;
  decimals?: number;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  isCurrency = true,
  currencySymbol = '₹',
  decimals = 2,
  className = '',
}) => {
  const prevValue = useRef(value);
  const [glowState, setGlowState] = useState<'up' | 'down' | null>(null);

  const spring = useSpring(value, {
    stiffness: 90,
    damping: 18,
    mass: 0.8,
  });

  const display = useTransform(spring, (latest) => {
    if (isCurrency) {
      return currencySymbol === '₹' ? formatINR(latest, true) : `${currencySymbol}${formatINR(latest, false)}`;
    }
    return latest.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  });

  useEffect(() => {
    if (value > prevValue.current) {
      setGlowState('up');
      const timer = setTimeout(() => setGlowState(null), 650);
      prevValue.current = value;
      return () => clearTimeout(timer);
    } else if (value < prevValue.current) {
      setGlowState('down');
      const timer = setTimeout(() => setGlowState(null), 650);
      prevValue.current = value;
      return () => clearTimeout(timer);
    }
  }, [value]);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return (
    <motion.span
      className={`tabular-nums font-mono transition-colors duration-300 ${
        glowState === 'up'
          ? 'text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.8)]'
          : glowState === 'down'
          ? 'text-rose-400 drop-shadow-[0_0_12px_rgba(251,113,133,0.8)]'
          : ''
      } ${className}`}
    >
      <motion.span>{display}</motion.span>
    </motion.span>
  );
};
