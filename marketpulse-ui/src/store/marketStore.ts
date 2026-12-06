import { create } from 'zustand';
import { DashboardResponse, Alert, AssetQuote } from '../types/market';
import { mockDashboardData } from '../mock/mockData';

interface MarketState {
  dashboard: DashboardResponse;
  selectedSymbol: string;
  isLive: boolean;
  isBackendConnected: boolean;
  lastUpdated: string;
  triggerModalAlert: Alert | null;
  activeTab: 'dashboard' | 'alerts' | 'briefing';
  searchQuery: string;
  isCommandPaletteOpen: boolean;

  setDashboard: (data: DashboardResponse) => void;
  updateQuotes: (quotes: AssetQuote[]) => void;
  setSelectedSymbol: (symbol: string) => void;
  setIsBackendConnected: (connected: boolean) => void;
  setActiveTab: (tab: 'dashboard' | 'alerts' | 'briefing') => void;
  setSearchQuery: (query: string) => void;
  setIsCommandPaletteOpen: (open: boolean) => void;
  setTriggerModalAlert: (alert: Alert | null) => void;
  simulateTriggerAlert: () => void;
  simulatePriceTick: () => void;
  addAlert: (alert: Alert) => void;
  removeAlert: (id: number) => void;
}

export function normalizeDashboardData(data: any, fallback?: DashboardResponse): DashboardResponse {
  const base = fallback || mockDashboardData;
  if (!data || typeof data !== 'object') return base;

  return {
    marketState: data.marketState || base.marketState || 'REGULAR',
    timestamp: data.timestamp || data.serverTime || new Date().toISOString(),
    metalsInr: data.metalsInr || base.metalsInr,
    quotes: Array.isArray(data.quotes) && data.quotes.length > 0 ? data.quotes : base.quotes,
    trends: Array.isArray(data.trends) ? data.trends : base.trends,
    activeAlerts: Array.isArray(data.activeAlerts) ? data.activeAlerts : base.activeAlerts,
    recentTriggeredAlerts: Array.isArray(data.recentTriggeredAlerts)
      ? data.recentTriggeredAlerts
      : Array.isArray(data.recentTriggered)
      ? data.recentTriggered
      : base.recentTriggeredAlerts,
    todayBriefing: data.todayBriefing || data.briefing || base.todayBriefing,
    insights: Array.isArray(data.insights) ? data.insights : base.insights,
  };
}

export const useMarketStore = create<MarketState>((set, get) => ({
  dashboard: mockDashboardData,
  selectedSymbol: 'GC=F',
  isLive: true,
  isBackendConnected: false,
  lastUpdated: new Date().toLocaleTimeString(),
  triggerModalAlert: null,
  activeTab: 'dashboard',
  searchQuery: '',
  isCommandPaletteOpen: false,

  setDashboard: (data) => {
    const current = get().dashboard;
    const normalized = normalizeDashboardData(data, current);
    set({
      dashboard: normalized,
      lastUpdated: new Date().toLocaleTimeString(),
    });
  },

  updateQuotes: (quotes) => set((state) => ({
    dashboard: {
      ...state.dashboard,
      quotes,
    },
    lastUpdated: new Date().toLocaleTimeString(),
  })),

  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
  setIsBackendConnected: (connected) => set({ isBackendConnected: connected }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setIsCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
  setTriggerModalAlert: (alert) => set({ triggerModalAlert: alert }),

  simulateTriggerAlert: () => {
    const { dashboard } = get();
    const active = dashboard.activeAlerts;
    if (active.length === 0) return;

    const toTrigger = active[0];
    const updatedActive = active.slice(1);
    const triggeredAlert: Alert = {
      ...toTrigger,
      status: 'TRIGGERED',
      triggeredAt: new Date().toISOString(),
      triggeredPrice: toTrigger.targetPrice,
      recommendationAction: 'BUY_NOW',
      recommendationText: `Simulated breakout triggered for ${toTrigger.symbol}. Technical momentum confirms upside follow-through.`,
    };

    set({
      dashboard: {
        ...dashboard,
        activeAlerts: updatedActive,
        recentTriggeredAlerts: [triggeredAlert, ...dashboard.recentTriggeredAlerts],
      },
      triggerModalAlert: triggeredAlert,
    });
  },

  simulatePriceTick: () => {
    const { dashboard, isBackendConnected } = get();
    // Only simulate local random walk if backend is disconnected or offline fallback
    if (isBackendConnected) return;
    if (!dashboard || !Array.isArray(dashboard.quotes) || dashboard.quotes.length === 0) return;

    const updatedQuotes = dashboard.quotes.map((q) => {
      const volatility = 0.002;
      const delta = (Math.random() - 0.49) * volatility;
      const basePrice = q.price != null && !isNaN(q.price) ? q.price : 100;
      const baseChange = q.changePercent != null && !isNaN(q.changePercent) ? q.changePercent : 0;
      const newPrice = Number((basePrice * (1 + delta)).toFixed(2));
      const newChange = Number((baseChange + delta * 10).toFixed(2));
      let newInrPrice = q.inrPrice;
      if (q.inrPrice != null && !isNaN(q.inrPrice)) {
        newInrPrice = Number((q.inrPrice * (1 + delta)).toFixed(2));
      }

      return {
        ...q,
        price: newPrice,
        changePercent: newChange,
        inrPrice: newInrPrice,
        timestamp: new Date().toISOString(),
      };
    });

    set({
      dashboard: {
        ...dashboard,
        quotes: updatedQuotes,
      },
      lastUpdated: new Date().toLocaleTimeString(),
    });
  },

  addAlert: (alert) => set((state) => ({
    dashboard: {
      ...state.dashboard,
      activeAlerts: [alert, ...state.dashboard.activeAlerts],
    },
  })),

  removeAlert: (id) => set((state) => ({
    dashboard: {
      ...state.dashboard,
      activeAlerts: state.dashboard.activeAlerts.filter((a) => a.id !== id),
    },
  })),
}));
