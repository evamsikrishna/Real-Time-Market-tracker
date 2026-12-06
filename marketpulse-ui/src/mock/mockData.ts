import { DashboardResponse } from '../types/market';

export const mockDashboardData: DashboardResponse = {
  marketState: 'REGULAR',
  timestamp: new Date().toISOString(),
  metalsInr: {
    goldPer10gInr: 131124.00,
    silverPerKgInr: 189856.00,
    usdInr: 96.73,
    timestamp: new Date().toISOString(),
    stale: false,
    note: 'international spot price converted to INR (local jeweller rates differ)'
  },
  quotes: [
    {
      symbol: 'GC=F',
      displayName: 'Gold (24K Spot)',
      assetType: 'GOLD',
      price: 2685.40,
      currency: 'USD',
      previousClose: 2670.10,
      changePercent: 0.57,
      timestamp: new Date().toISOString(),
      inrPrice: 131124.00,
      inrUnit: 'per 10g',
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'SI=F',
      displayName: 'Silver (Spot)',
      assetType: 'SILVER',
      price: 31.85,
      currency: 'USD',
      previousClose: 31.50,
      changePercent: 1.11,
      timestamp: new Date().toISOString(),
      inrPrice: 189856.00,
      inrUnit: 'per 1kg',
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'USDINR=X',
      displayName: 'USD/INR',
      assetType: 'CURRENCY',
      price: 96.73,
      currency: 'INR',
      previousClose: 96.65,
      changePercent: 0.08,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: '^NSEI',
      displayName: 'NIFTY 50',
      assetType: 'INDEX',
      price: 22520.00,
      currency: 'INR',
      previousClose: 22450.00,
      changePercent: 0.31,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'RELIANCE.NS',
      displayName: 'Reliance',
      assetType: 'STOCK',
      price: 2742.60,
      currency: 'INR',
      previousClose: 2720.00,
      changePercent: 0.83,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'TCS.NS',
      displayName: 'TCS',
      assetType: 'STOCK',
      price: 3915.20,
      currency: 'INR',
      previousClose: 3940.50,
      changePercent: -0.64,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'INFY.NS',
      displayName: 'Infosys',
      assetType: 'STOCK',
      price: 1845.75,
      currency: 'INR',
      previousClose: 1832.00,
      changePercent: 0.75,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'HDFCBANK.NS',
      displayName: 'HDFC Bank',
      assetType: 'STOCK',
      price: 1682.30,
      currency: 'INR',
      previousClose: 1675.00,
      changePercent: 0.44,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'ICICIBANK.NS',
      displayName: 'ICICI Bank',
      assetType: 'STOCK',
      price: 1248.90,
      currency: 'INR',
      previousClose: 1238.40,
      changePercent: 0.85,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'SBIN.NS',
      displayName: 'SBI',
      assetType: 'STOCK',
      price: 792.40,
      currency: 'INR',
      previousClose: 786.10,
      changePercent: 0.80,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'ITC.NS',
      displayName: 'ITC',
      assetType: 'STOCK',
      price: 472.10,
      currency: 'INR',
      previousClose: 470.80,
      changePercent: 0.28,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    }
  ],
  trends: [
    {
      symbol: 'GC=F',
      shortTermTrend: 'UP',
      sma5: 2678.10,
      sma20: 2650.40,
      rsi14: 64.2,
      volatility: 12.4,
      momentumScore: 78,
      signal: 'BULLISH',
      analyzedAt: new Date().toISOString()
    },
    {
      symbol: 'SI=F',
      shortTermTrend: 'UP',
      sma5: 31.40,
      sma20: 30.80,
      rsi14: 67.8,
      volatility: 18.2,
      momentumScore: 82,
      signal: 'BULLISH',
      analyzedAt: new Date().toISOString()
    },
    {
      symbol: 'RELIANCE.NS',
      shortTermTrend: 'UP',
      sma5: 2730.00,
      sma20: 2705.50,
      rsi14: 61.5,
      volatility: 14.2,
      momentumScore: 72,
      signal: 'BULLISH',
      analyzedAt: new Date().toISOString()
    },
    {
      symbol: 'TCS.NS',
      shortTermTrend: 'DOWN',
      sma5: 3935.00,
      sma20: 3960.00,
      rsi14: 44.1,
      volatility: 11.5,
      momentumScore: -35,
      signal: 'BEARISH',
      analyzedAt: new Date().toISOString()
    }
  ],
  activeAlerts: [
    {
      id: 1,
      symbol: 'GC=F',
      condition: 'ABOVE',
      targetPrice: 132000,
      currentPriceAtCreation: 130500,
      currentPrice: 131124.00,
      distancePercent: 0.67,
      unit: 'INR per 10g',
      status: 'ACTIVE',
      createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 2,
      symbol: 'RELIANCE.NS',
      condition: 'ABOVE',
      targetPrice: 2760,
      currentPriceAtCreation: 2720,
      currentPrice: 2742.60,
      distancePercent: 0.63,
      unit: 'INR',
      status: 'ACTIVE',
      createdAt: new Date(Date.now() - 7200000).toISOString()
    }
  ],
  recentTriggeredAlerts: [
    {
      id: 99,
      symbol: 'SI=F',
      condition: 'ABOVE',
      targetPrice: 188000,
      currentPrice: 189856.00,
      triggeredPrice: 188250.00,
      status: 'TRIGGERED',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      triggeredAt: new Date(Date.now() - 1800000).toISOString(),
      recommendationAction: 'BUY_NOW',
      recommendationText: 'Breakout above key resistance level with high volume.'
    }
  ],
  todayBriefing: {
    id: 1,
    date: new Date().toISOString().split('T')[0],
    headline: 'Market Pulse: Indian Benchmark Nifty 50 Holds Firm Above 22,500',
    sentiment: 'BULLISH',
    sentimentScore: 68,
    source: 'AI',
    generatedAt: new Date().toISOString(),
    sections: [
      {
        title: 'Macro Overview',
        text: 'Nifty 50 trades resiliently at 22,520 with private banking and energy giants leading gains.'
      },
      {
        title: 'Precious Metals in INR',
        text: 'Gold 24K spot sits at ₹1,31,124 per 10g. Silver commands ₹1,89,856 per kg with strong safe-haven bids.'
      },
      {
        title: 'Key Movers',
        text: 'Reliance (+0.83%) and ICICI Bank (+0.85%) maintain solid buy momentum while IT consolidates.'
      }
    ]
  },
  insights: [
    {
      type: 'ALERT_APPROACHING',
      severity: 'WATCH',
      symbol: 'GC=F',
      message: 'Your Gold alert (ABOVE ₹1,32,000) is within 0.67% of triggering with bullish momentum.',
      alertId: 1,
      createdAt: new Date().toISOString()
    },
    {
      type: 'ALERT_APPROACHING',
      severity: 'WATCH',
      symbol: 'RELIANCE.NS',
      message: 'Reliance is 0.63% away from your ₹2,760 target level.',
      alertId: 2,
      createdAt: new Date().toISOString()
    }
  ]
};
