import { DashboardResponse } from '../types/market';

export const MOCK_DASHBOARD: DashboardResponse = {
  marketState: 'REGULAR',
  timestamp: new Date().toISOString(),
  metalsInr: {
    goldPer10gInr: 131250.45,
    silverPerKgInr: 189920.80,
    usdInr: 86.82,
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
      inrPrice: 131250.45,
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
      inrPrice: 189920.80,
      inrUnit: 'per 1kg',
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'USDINR=X',
      displayName: 'USD/INR',
      assetType: 'CURRENCY',
      price: 86.82,
      currency: 'INR',
      previousClose: 86.75,
      changePercent: 0.08,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: '^NSEI',
      displayName: 'NIFTY 50',
      assetType: 'INDEX',
      price: 24964.25,
      currency: 'INR',
      previousClose: 24890.10,
      changePercent: 0.30,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'RELIANCE.NS',
      displayName: 'Reliance Industries',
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
      symbol: 'TMPV.NS',
      displayName: 'Tata Motors',
      assetType: 'STOCK',
      price: 928.15,
      currency: 'INR',
      previousClose: 935.00,
      changePercent: -0.73,
      timestamp: new Date().toISOString(),
      marketState: 'REGULAR',
      stale: false
    },
    {
      symbol: 'SBIN.NS',
      displayName: 'State Bank of India',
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
      displayName: 'ITC Limited',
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
    },
    {
      symbol: '^NSEI',
      shortTermTrend: 'UP',
      sma5: 24920.00,
      sma20: 24780.00,
      rsi14: 58.7,
      volatility: 9.8,
      momentumScore: 55,
      signal: 'BULLISH',
      analyzedAt: new Date().toISOString()
    }
  ],
  activeAlerts: [
    {
      id: 101,
      symbol: 'GC=F',
      condition: 'ABOVE',
      targetPrice: 132000,
      currentPriceAtCreation: 130500,
      currentPrice: 131250.45,
      distancePercent: 0.57,
      unit: 'INR per 10g',
      status: 'ACTIVE',
      createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 102,
      symbol: 'RELIANCE.NS',
      condition: 'ABOVE',
      targetPrice: 2780,
      currentPriceAtCreation: 2710,
      currentPrice: 2742.60,
      distancePercent: 1.36,
      unit: 'INR',
      status: 'ACTIVE',
      createdAt: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: 103,
      symbol: 'TCS.NS',
      condition: 'BELOW',
      targetPrice: 3880,
      currentPriceAtCreation: 3940,
      currentPrice: 3915.20,
      distancePercent: 0.91,
      unit: 'INR',
      status: 'ACTIVE',
      createdAt: new Date(Date.now() - 14400000).toISOString()
    }
  ],
  recentTriggeredAlerts: [
    {
      id: 99,
      symbol: 'SI=F',
      condition: 'ABOVE',
      targetPrice: 188000,
      currentPrice: 189920.80,
      triggeredPrice: 188250.00,
      status: 'TRIGGERED',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      triggeredAt: new Date(Date.now() - 1800000).toISOString(),
      recommendationAction: 'BUY_NOW',
      recommendationText: 'Breakout above key psychological resistance with RSI at 68. Momentum indicates strong institutional accumulation.'
    }
  ],
  todayBriefing: {
    id: 1,
    date: new Date().toISOString().split('T')[0],
    headline: 'Morning Market Pulse: Indian Markets Trade with Bullish Bias (+62)',
    sentiment: 'BULLISH',
    sentimentScore: 62,
    source: 'RULES',
    generatedAt: new Date().toISOString(),
    sections: [
      {
        title: 'Market Overview & Sentiment',
        text: 'Nifty 50 maintains positive momentum holding above 24,900, supported by broad-based strength in private banks and energy heavyweights.'
      },
      {
        title: 'Precious Metals in INR',
        text: 'Gold 24K international spot converts to ₹1,31,250 per 10g (+0.57%). Silver spot trades at ₹1,89,920 per 1kg (+1.11%), outperforming broader commodities.'
      },
      {
        title: 'Top Stocks in Focus',
        text: 'Reliance (+0.83%) and ICICI Bank (+0.85%) lead index gains, while IT majors experience moderate profit-taking ahead of weekly derivative expiry.'
      },
      {
        title: 'What to Watch Today',
        text: 'Sustained consolidation above 24,950 could trigger fresh short covering. Watch INR stability against USD at 86.82 for foreign flow continuity.'
      }
    ]
  },
  insights: [
    {
      type: 'ALERT_APPROACHING',
      severity: 'WATCH',
      symbol: 'GC=F',
      message: 'Your Gold alert (ABOVE ₹1,32,000) is within 0.57% of triggering, and current momentum is trending UP.',
      alertId: 101,
      createdAt: new Date().toISOString()
    },
    {
      type: 'ALERT_APPROACHING',
      severity: 'WATCH',
      symbol: 'TCS.NS',
      message: 'Your TCS alert (BELOW ₹3,880) is within 0.91% of triggering as momentum continues downward.',
      alertId: 103,
      createdAt: new Date().toISOString()
    },
    {
      type: 'MARKET_OVERVIEW',
      severity: 'INFO',
      symbol: '^NSEI',
      message: 'Nifty 50 is trending bullish with short-term moving averages aligned positively.',
      createdAt: new Date().toISOString()
    }
  ]
};

export function generateMockHistory(symbol: string, range: string = '5d') {
  const points = [];
  const basePrice = symbol.includes('GC') ? 2670 : symbol.includes('SI') ? 31.5 : symbol.includes('RELIANCE') ? 2720 : 1680;
  const count = range === '1d' ? 24 : range === '5d' ? 60 : 90;
  let current = basePrice;
  const now = Date.now();
  const step = (5 * 24 * 3600 * 1000) / count;

  for (let i = count; i >= 0; i--) {
    const time = new Date(now - i * step).toISOString();
    const change = (Math.random() - 0.48) * (basePrice * 0.008);
    current += change;
    points.push({
      timestamp: time,
      close: Number(current.toFixed(2)),
      open: Number((current - change * 0.5).toFixed(2)),
      high: Number((current + Math.abs(change) * 0.8).toFixed(2)),
      low: Number((current - Math.abs(change) * 0.8).toFixed(2)),
      volume: Math.floor(Math.random() * 50000) + 10000
    });
  }
  return points;
}
