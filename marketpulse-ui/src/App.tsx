import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useMarketStore } from './store/marketStore';
import { ToastProvider } from './components/ToastStack';
import { LiveTicker } from './components/LiveTicker';
import { PriceCard } from './components/PriceCard';
import { PriceChart } from './components/PriceChart';
import { AlertForm } from './components/AlertForm';
import { AlertList } from './components/AlertList';
import { BriefingCard } from './components/BriefingCard';
import { TopStocks } from './components/TopStocks';
import { InsightsStrip } from './components/InsightsStrip';
import { StocksTable } from './components/StocksTable';
import { TriggerModal } from './components/TriggerModal';
import { CommandPalette } from './components/CommandPalette';
import { MobileNav } from './components/MobileNav';
import { Sidebar } from './components/Sidebar';
import { IntroLoader } from './components/IntroLoader';
import { MagneticButton } from './components/MagneticButton';
import { API_BASE } from './config/api';
import {
  LayoutDashboard,
  TrendingUp,
  Zap,
  Bell,
  BarChart3,
  Sparkles,
  Search,
  Clock,
  ShieldCheck,
} from 'lucide-react';

export const App: React.FC = () => {
  const dashboard = useMarketStore((s) => s.dashboard);
  const setDashboard = useMarketStore((s) => s.setDashboard);
  const isBackendConnected = useMarketStore((s) => s.isBackendConnected);
  const setIsBackendConnected = useMarketStore((s) => s.setIsBackendConnected);
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol);
  const setIsCommandPaletteOpen = useMarketStore((s) => s.setIsCommandPaletteOpen);
  const simulateTrigger = useMarketStore((s) => s.simulateTriggerAlert);

  const [isIntroDone, setIsIntroDone] = useState(() => Boolean(sessionStorage.getItem('mp_visited')));
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [currentTime, setCurrentTime] = useState(() => new Date().toLocaleTimeString('en-IN'));
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);

  const highlightTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleIntroComplete = useCallback(() => {
    setIsIntroDone(true);
  }, []);

  // Live real-time clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-IN'));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch real backend data and subscribe to SSE stream
  useEffect(() => {
    let sse: EventSource | null = null;

    const fetchLiveDashboard = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dashboard`);
        if (res.ok) {
          const data = await res.json();
          setDashboard(data);
          setIsBackendConnected(true);
        } else {
          setIsBackendConnected(false);
        }
      } catch {
        setIsBackendConnected(false);
      }
    };

    fetchLiveDashboard();
    const pollTimer = setInterval(fetchLiveDashboard, 15000);

    // Simulated 3-second live price tick if backend is offline/disconnected
    const tickTimer = setInterval(() => {
      useMarketStore.getState().simulatePriceTick();
    }, 3000);

    // Setup SSE stream if supported
    try {
      sse = new EventSource(`${API_BASE}/api/stream`);
      sse.onopen = () => setIsBackendConnected(true);
      sse.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload && Array.isArray(payload.quotes)) {
            useMarketStore.getState().updateQuotes(payload.quotes);
            setIsBackendConnected(true);
          }
        } catch {
          // ignore parse errors
        }
      };
      sse.onerror = () => {
        setIsBackendConnected(false);
      };
    } catch {
      setIsBackendConnected(false);
    }

    return () => {
      clearInterval(pollTimer);
      clearInterval(tickTimer);
      if (sse) {
        try {
          sse.close();
        } catch {
          // ignore close error
        }
      }
    };
  }, [setDashboard, setIsBackendConnected]);

  // Section smooth-scrolling & highlight handler
  const handleSectionClick = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setHighlightedSection(sectionId);
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = setTimeout(() => {
        setHighlightedSection(null);
      }, 1400);
    }
  }, []);

  // IntersectionObserver to sync active section on scroll
  useEffect(() => {
    const sectionIds = ['dashboard', 'prices', 'briefing', 'alerts', 'stocks', 'insights'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible && visible.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Quotes
  const quotes = dashboard?.quotes ?? [];
  const gold = quotes.find((q) => q?.symbol === 'GC=F');
  const silver = quotes.find((q) => q?.symbol === 'SI=F');
  const usdInr = quotes.find((q) => q?.symbol === 'USDINR=X');
  const nifty = quotes.find((q) => q?.symbol === '^NSEI');

  const activeAlertsCount = dashboard?.activeAlerts?.length || 0;

  return (
    <ToastProvider>
      {!isIntroDone && <IntroLoader onComplete={handleIntroComplete} />}

      <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col md:flex-row relative selection:bg-sky-500/30 selection:text-sky-200">
        {/* Fixed Collapsible Left Sidebar (Desktop) */}
        <Sidebar
          activeSection={activeSection}
          onSectionClick={handleSectionClick}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          activeAlertCount={activeAlertsCount}
        />

        {/* Main Content Area to the Right */}
        <div
          className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
            isSidebarCollapsed ? 'md:ml-[76px]' : 'md:ml-[240px]'
          }`}
        >
          {/* Sticky Top Header */}
          <header className="sticky top-0 z-30 bg-[#090d16]/90 backdrop-blur-2xl border-b border-white/5 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
            {/* Left Header Title */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <span className="font-black text-lg sm:text-xl tracking-tight text-white">
                  MarketPulse <span className="text-sky-400">AI</span>
                </span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 hidden sm:inline-block">
                  LIVE TRACKER
                </span>
              </div>
            </div>

            {/* Right Status Badges & Controls */}
            <div className="flex items-center gap-2.5 sm:gap-4">
              {/* Market Open/Closed Status */}
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-slate-300">
                  {dashboard.marketState === 'REGULAR' ? 'NSE Open' : 'NSE Closed'}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">09:15-15:30 IST</span>
              </div>

              {/* Digital Clock */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs font-mono font-bold text-slate-300">
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>{currentTime}</span>
              </div>

              {/* Backend Connection Live Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/5 text-xs font-medium">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isBackendConnected
                      ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] animate-pulse'
                      : 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]'
                  }`}
                />
                {isBackendConnected ? (
                  <span className="text-slate-300 font-mono text-[11px] hidden sm:inline">
                    Backend Live
                  </span>
                ) : (
                  <span className="text-amber-300 font-mono text-[11px] font-semibold">
                    Demo data
                  </span>
                )}
              </div>

              {/* Quick Search Ctrl+K Button */}
              <button
                onClick={() => setIsCommandPaletteOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                title="Search assets and navigate"
              >
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden sm:inline-block text-[10px] font-mono px-1 py-0.5 rounded bg-white/10 text-slate-400">
                  Ctrl+K
                </kbd>
              </button>

              {/* Simulate Trigger Button */}
              <MagneticButton
                onClick={simulateTrigger}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/20 transition-all shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Simulate Trigger</span>
              </MagneticButton>
            </div>
          </header>

          {/* Marquee Live Ticker */}
          <LiveTicker />

          {/* Main Scrollable Content */}
          <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-14 pb-28 md:pb-16">
            {/* SECTION 1: Insights & Cross-Asset Overlaps */}
            <section
              id="insights"
              className={`scroll-mt-24 transition-all duration-500 rounded-3xl ${
                highlightedSection === 'insights' ? 'ring-2 ring-sky-400/50 p-2 bg-sky-500/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-3 mb-5 border-b border-white/5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
                      <span>Market Insights &amp; Overlaps</span>
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300">
                        ACTIVE
                      </span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Cross-asset correlations connecting active user alerts with technical breakout momentum
                    </p>
                  </div>
                </div>
              </div>

              <InsightsStrip />
            </section>

            {/* SECTION 2: Spot Prices & Precious Metals (3 columns on desktop) */}
            <section
              id="prices"
              className={`scroll-mt-24 transition-all duration-500 rounded-3xl ${
                highlightedSection === 'prices' ? 'ring-2 ring-amber-400/50 p-2 bg-amber-500/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-white/5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      Precious Metals &amp; Spot Prices
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Real-time Indian currency spot values with 3D tilt, 5-day trajectory sparklines, and click shockwave
                    </p>
                  </div>
                </div>
              </div>

              {/* 3 Columns Desktop Grid for Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <PriceCard
                  title="Gold 24K Spot INR"
                  symbol="GC=F"
                  price={dashboard.metalsInr?.goldPer10gInr || 131124}
                  usdSpotPrice={gold?.price}
                  changePercent={gold?.changePercent || 0.57}
                  unitLabel="per 10 grams (Spot Rate)"
                  theme="gold"
                  sparklineData={[130200, 130450, 130800, 130600, 131000, 131124]}
                  onClick={() => setSelectedSymbol('GC=F')}
                />

                <PriceCard
                  title="Silver Spot INR"
                  symbol="SI=F"
                  price={dashboard.metalsInr?.silverPerKgInr || 189856}
                  usdSpotPrice={silver?.price}
                  changePercent={silver?.changePercent || 1.11}
                  unitLabel="per 1 kg (Spot Rate)"
                  theme="silver"
                  sparklineData={[187500, 188100, 188600, 189200, 189400, 189856]}
                  onClick={() => setSelectedSymbol('SI=F')}
                />

                <PriceCard
                  title="USD / INR Rate"
                  symbol="USDINR=X"
                  price={dashboard.metalsInr?.usdInr || 96.73}
                  changePercent={usdInr?.changePercent || 0.08}
                  unitLabel="RBI Reference Spot Rate"
                  theme="currency"
                  sparklineData={[96.4, 96.5, 96.55, 96.62, 96.68, 96.73]}
                  onClick={() => setSelectedSymbol('USDINR=X')}
                />

                {/* 4th Card: NIFTY 50 Benchmark spans across or wraps cleanly */}
                <div className="md:col-span-2 lg:col-span-3">
                  <PriceCard
                    title="NIFTY 50 Index"
                    symbol="^NSEI"
                    price={nifty?.price || 22520.0}
                    changePercent={nifty?.changePercent || 0.31}
                    unitLabel="National Stock Exchange Benchmark Index"
                    theme="nifty"
                    sparklineData={[22350, 22400, 22420, 22480, 22500, 22520]}
                    onClick={() => setSelectedSymbol('^NSEI')}
                  />
                </div>
              </div>
            </section>

            {/* SECTION 3: Dashboard (Interactive Chart & Top Stocks: 2 columns) */}
            <section
              id="dashboard"
              className={`scroll-mt-24 transition-all duration-500 rounded-3xl ${
                highlightedSection === 'dashboard' ? 'ring-2 ring-sky-400/50 p-2 bg-sky-500/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-white/5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                    <LayoutDashboard className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      Market Dashboard &amp; Telemetry
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      High-resolution interactive candlestick area chart paired with top momentum bluechip movers
                    </p>
                  </div>
                </div>
              </div>

              {/* 2 Columns on Desktop: Chart (7 cols) + Top Stocks (5 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7">
                  <PriceChart symbol={selectedSymbol} />
                </div>
                <div className="lg:col-span-5">
                  <TopStocks />
                </div>
              </div>
            </section>

            {/* SECTION 4: Market Pulse AI Intelligence (Briefing) */}
            <section
              id="briefing"
              className={`scroll-mt-24 transition-all duration-500 rounded-3xl ${
                highlightedSection === 'briefing' ? 'ring-2 ring-violet-400/50 p-2 bg-violet-500/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-white/5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                      <span>Market Pulse AI Intelligence</span>
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                        SYNTHESIZED
                      </span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Automated macro sentiment scoring, technical advance-decline indicators, and daily briefing insights
                    </p>
                  </div>
                </div>
              </div>

              <BriefingCard />
            </section>

            {/* SECTION 5: Blue-Chip Stocks Directory (Full Width Table) */}
            <section
              id="stocks"
              className={`scroll-mt-24 transition-all duration-500 rounded-3xl ${
                highlightedSection === 'stocks' ? 'ring-2 ring-emerald-400/50 p-2 bg-emerald-500/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-white/5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                      Blue-Chip Stocks Directory
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      National Stock Exchange real-time quotes with sortable metrics, status indicators, and one-click charting
                    </p>
                  </div>
                </div>
              </div>

              <StocksTable />
            </section>

            {/* SECTION 6: Price Alerts & Triggers */}
            <section
              id="alerts"
              className={`scroll-mt-24 transition-all duration-500 rounded-3xl ${
                highlightedSection === 'alerts' ? 'ring-2 ring-amber-400/50 p-2 bg-amber-500/[0.03]' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-3 mb-6 border-b border-white/5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                      <span>Price Alerts &amp; Triggers</span>
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {activeAlertsCount} ACTIVE
                      </span>
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                      Configure automated threshold triggers with technical proximity indicators and instant execution confetti celebration
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <AlertForm />
                <AlertList />
              </div>
            </section>
          </main>
        </div>

        {/* Trigger Modal Celebration (Confetti + Recommendation) */}
        <TriggerModal />

        {/* Command Palette (Ctrl+K) */}
        <CommandPalette />

        {/* Mobile Bottom Navigation */}
        <MobileNav activeSection={activeSection} onSectionClick={handleSectionClick} />
      </div>
    </ToastProvider>
  );
};

export default App;
