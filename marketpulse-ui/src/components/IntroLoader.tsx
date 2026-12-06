import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const IntroLoader: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [hasVisited] = useState(() => Boolean(sessionStorage.getItem('mp_visited')));

  useEffect(() => {
    // If already visited this session, complete immediately
    if (hasVisited) {
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem('mp_visited', 'true');
          if (containerRef.current) {
            containerRef.current.style.display = 'none';
            containerRef.current.style.pointerEvents = 'none';
          }
          onComplete();
        },
      });

      tl.fromTo(
        logoRef.current,
        { scale: 0.5, opacity: 0, rotate: -20 },
        { scale: 1, opacity: 1, rotate: 0, duration: 0.6, ease: 'back.out(1.7)' }
      )
        .fromTo(
          textRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
          '-=0.3'
        )
        .fromTo(
          barRef.current,
          { width: '0%' },
          { width: '100%', duration: 0.6, ease: 'power1.inOut' },
          '-=0.2'
        )
        .to(containerRef.current, {
          opacity: 0,
          scale: 1.05,
          duration: 0.4,
          ease: 'power3.inOut',
        });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  if (hasVisited) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07090e] text-white"
    >
      <div className="flex flex-col items-center gap-4">
        <div
          ref={logoRef}
          className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-amber-400 p-0.5 shadow-[0_0_50px_rgba(56,189,248,0.4)]"
        >
          <div className="w-full h-full bg-[#07090e] rounded-2xl flex items-center justify-center font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-amber-300">
            M
          </div>
        </div>

        <h1
          ref={textRef}
          className="text-2xl font-black tracking-tight text-white flex items-center gap-2"
        >
          <span>MarketPulse</span>
          <span className="text-sky-400">AI</span>
        </h1>

        <div className="w-48 h-1 rounded-full bg-white/10 overflow-hidden mt-3">
          <div
            ref={barRef}
            className="h-full bg-gradient-to-r from-sky-500 to-amber-400 rounded-full"
          />
        </div>
      </div>
    </div>
  );
};
