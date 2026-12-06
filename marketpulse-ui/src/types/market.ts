export type AssetType = 'GOLD' | 'SILVER' | 'CURRENCY' | 'INDEX' | 'STOCK';

export type AlertCondition = 'ABOVE' | 'BELOW';
export type AlertStatus = 'ACTIVE' | 'TRIGGERED' | 'CANCELLED';
export type ActionType = 'BUY_NOW' | 'WAIT' | 'SELL_NOW' | 'HOLD';
export type InsightSeverity = 'INFO' | 'WATCH' | 'ACTION';

export interface PricePoint {
  timestamp: string;
  close: number;
  open?: number;
  high?: number;
  low?: number;
  volume?: number;
}

export interface AssetQuote {
  symbol: string;
  displayName: string;
  assetType: AssetType;
  price: number;
  currency: string;
  previousClose: number;
  changePercent: number;
  timestamp: string;
  inrPrice?: number;
  inrUnit?: string;
  marketState?: string;
  stale: boolean;
}

export interface MetalsInrResponse {
  goldPer10gInr: number;
  silverPerKgInr: number;
  usdInr: number;
  timestamp: string;
  stale: boolean;
  note: string;
}

export interface TrendAnalysis {
  symbol: string;
  shortTermTrend: 'UP' | 'DOWN' | 'SIDEWAYS';
  sma5: number;
  sma20: number;
  rsi14: number;
  volatility: number;
  momentumScore: number;
  signal: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  analyzedAt: string;
}

export interface Alert {
  id: number;
  symbol: string;
  condition: AlertCondition;
  targetPrice: number;
  currentPriceAtCreation?: number;
  currentPrice?: number;
  distancePercent?: number;
  unit?: string;
  status: AlertStatus;
  createdAt: string;
  triggeredAt?: string;
  triggeredPrice?: number;
  recommendationAction?: ActionType;
  recommendationText?: string;
}

export interface CreateAlertRequest {
  symbol: string;
  condition: AlertCondition;
  targetPrice: number;
}

export interface BriefingSection {
  title: string;
  text: string;
}

export interface BriefingResponse {
  id?: number;
  date: string;
  headline: string;
  sections: BriefingSection[];
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  sentimentScore: number;
  source: 'AI' | 'RULES';
  generatedAt: string;
}

export interface Insight {
  type: string;
  severity: InsightSeverity;
  symbol: string;
  message: string;
  alertId?: number;
  createdAt: string;
}

export interface DashboardResponse {
  quotes: AssetQuote[];
  metalsInr: MetalsInrResponse;
  trends: TrendAnalysis[];
  activeAlerts: Alert[];
  recentTriggeredAlerts: Alert[];
  todayBriefing: BriefingResponse;
  insights: Insight[];
  marketState: string;
  timestamp: string;
}
