import React, { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi } from 'lightweight-charts';
import { generateMockHistory } from '../services/mockData';
import { API_BASE } from '../config/api';
import { useMarketStore } from '../store/marketStore';
import { formatINR, formatPercent } from '../utils/formatters';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface PriceChartProps {
  symbol?: string;
}

export const PriceChart: React.FC<PriceChartProps> = ({ symbol = 'GC=F' }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);
  const [range, setRange] = useState<'1D' | '5D' | '1M' | '3M'>('5D');
  const quotes = useMarketStore((s) => s.dashboard?.quotes ?? []);

  const selectedQuote = quotes.find((q) => q?.symbol === symbol) || quotes[0];
  const isUp = (selectedQuote?.changePercent || 0) >= 0;

  useEffect(() => {
    if (!chartContainerRef.current) return;
    let isDisposed = false;

    // Clear previous DOM nodes if any
    chartContainerRef.current.innerHTML = '';
    const containerWidth = chartContainerRef.current.clientWidth || 600;

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      width: containerWidth,
      height: 380,
      layout: {
        background: { color: 'transparent' },
        textColor: '#94a3b8',
        fontSize: 12,
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.03)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.03)' },
      },
      crosshair: {
        vertLine: { color: '#38bdf8', width: 1, style: 2 },
        horzLine: { color: '#38bdf8', width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.08)',
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.08)',
        timeVisible: true,
      },
    });

    const quoteIsUp = (selectedQuote?.changePercent || 0) >= 0;
    const topColor = quoteIsUp ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)';
    const bottomColor = quoteIsUp ? 'rgba(16, 185, 129, 0.00)' : 'rgba(244, 63, 94, 0.00)';
    const lineColor = quoteIsUp ? '#10b981' : '#f43f5e';

    const areaSeries = chart.addAreaSeries({
      topColor,
      bottomColor,
      lineColor,
      lineWidth: 2,
    });

    chartRef.current = chart;
    seriesRef.current = areaSeries;

    // Load history data (from API if available, else fallback to mock)
    const loadData = async () => {
      let rawPoints: any[] = [];
      try {
        const res = await fetch(`${API_BASE}/api/prices/${encodeURIComponent(symbol)}/history?range=${range.toLowerCase()}&interval=15m`);
        if (res.ok) {
          const apiPoints = await res.json();
          if (Array.isArray(apiPoints) && apiPoints.length > 0) {
            rawPoints = apiPoints;
          }
        }
      } catch (e) {
        // Fallback to mock
      }

      if (rawPoints.length === 0) {
        rawPoints = generateMockHistory(symbol, range.toLowerCase());
      }

      if (isDisposed) return;

      const formatted = rawPoints
        .map((p: any) => ({
          time: Math.floor(new Date(p.timestamp).getTime() / 1000) as any,
          value: typeof p.close === 'number' ? p.close : parseFloat(p.close || p.price || 0),
        }))
        .filter((p) => !isNaN(p.time) && !isNaN(p.value) && p.time > 0)
        .sort((a, b) => a.time - b.time)
        .filter((item, index, arr) => index === 0 || item.time > arr[index - 1].time);

      if (isDisposed) return;

      if (formatted.length > 0) {
        try {
          areaSeries.setData(formatted);
          chart.timeScale().fitContent();
        } catch (err) {
          console.warn('Lightweight charts setData error:', err);
        }
      }
    };

    loadData();

    const handleResize = () => {
      if (chartContainerRef.current && !isDisposed) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isDisposed = true;
      window.removeEventListener('resize', handleResize);
      try {
        chart.remove();
      } catch (e) {}
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [symbol, range]);

  // Update series colors smoothly on live price ticks without re-creating the entire chart
  useEffect(() => {
    if (seriesRef.current) {
      const quoteIsUp = (selectedQuote?.changePercent || 0) >= 0;
      seriesRef.current.applyOptions({
        topColor: quoteIsUp ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)',
        bottomColor: quoteIsUp ? 'rgba(16, 185, 129, 0.00)' : 'rgba(244, 63, 94, 0.00)',
        lineColor: quoteIsUp ? '#10b981' : '#f43f5e',
      });
    }
  }, [selectedQuote?.changePercent]);

  return (
    <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-white/10 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-xl font-bold text-white tracking-tight">
                {selectedQuote?.displayName || symbol}
              </h3>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                {symbol}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="font-mono text-base font-extrabold text-white">
                {selectedQuote?.inrPrice ? formatINR(selectedQuote.inrPrice) : selectedQuote?.currency === 'USD' ? `$${selectedQuote?.price}` : formatINR(selectedQuote?.price)}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
                  isUp ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                }`}
              >
                {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {formatPercent(selectedQuote?.changePercent)}
              </span>
            </div>
          </div>
        </div>

        {/* Range Selector Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
          {(['1D', '5D', '1M', '3M'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                range === r
                  ? 'bg-sky-500 text-white shadow-[0_0_15px_rgba(56,189,248,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div ref={chartContainerRef} className="w-full h-[380px] rounded-2xl overflow-hidden" />
    </div>
  );
};
