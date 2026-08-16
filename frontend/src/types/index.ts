export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string | null;
  is_active: boolean;
  is_verified: boolean;
  avatar_url?: string | null;
  created_at: string;
}

export interface UserRegister {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface StockQuote {
  symbol: string;
  company_name?: string | null;
  current_price: number;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  previous_close?: number | null;
  change?: number | null;
  change_percent?: number | null;
  volume?: number | null;
  market_cap?: number | null;
  pe_ratio?: number | null;
  eps?: number | null;
  dividend_yield?: number | null;
  week_52_high?: number | null;
  week_52_low?: number | null;
  sector?: string | null;
  industry?: string | null;
  currency: string;
}

export interface CandleBar {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockHistory {
  symbol: string;
  timeframe: string;
  bars: CandleBar[];
}

export interface StockSearchResult {
  symbol: string;
  name: string;
  exchange?: string | null;
  type?: string | null;
}

export interface MarketMover {
  symbol: string;
  name?: string | null;
  price: number;
  change_percent: number;
  volume?: number | null;
}

export interface MarketOverview {
  indices: Record<string, unknown>[];
  top_gainers: MarketMover[];
  top_losers: MarketMover[];
  ai_market_mood: string;
  ai_market_mood_score: number;
  heatmap: Record<string, unknown>[];
}

export interface PredictionRequest {
  symbol: string;
  model?: string;
  include_explanation?: boolean;
}

export interface PredictionResponse {
  symbol: string;
  trend: string;
  confidence: number;
  probabilities: Record<string, number>;
  model_used: string;
  feature_importance: Record<string, number>;
  expected_volatility: number;
  reason: string[];
  explanation: string;
  indicators_snapshot: Record<string, unknown>;
  model_comparison?: Record<string, unknown> | null;
  created_at: string;
}

export interface IndicatorResponse {
  symbol: string;
  timeframe: string;
  rsi?: number | null;
  macd?: Record<string, number> | null;
  ema_12?: number | null;
  ema_26?: number | null;
  sma_20?: number | null;
  sma_50?: number | null;
  sma_200?: number | null;
  vwap?: number | null;
  atr?: number | null;
  bollinger?: Record<string, number> | null;
  adx?: number | null;
  stochastic_rsi?: Record<string, number> | null;
  support?: number | null;
  resistance?: number | null;
  ma_crossover?: string | null;
  series: Record<string, unknown[]>;
}

export interface ModelMetrics {
  model: string;
  rmse: number;
  mae: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
}

export interface BacktestRequest {
  symbol: string;
  strategy: string;
  period?: string;
  initial_capital?: number;
}

export interface BacktestTrade {
  date: string;
  side: string;
  price: number;
  quantity: number;
  pnl?: number | null;
}

export interface BacktestResponse {
  symbol: string;
  strategy: string;
  win_rate: number;
  total_profit: number;
  total_loss: number;
  net_pnl: number;
  sharpe_ratio: number;
  max_drawdown: number;
  total_trades: number;
  equity_curve: Record<string, unknown>[];
  trades: BacktestTrade[];
}

export interface HoldingCreate {
  symbol: string;
  quantity: number;
  avg_buy_price: number;
  company_name?: string;
  sector?: string;
  notes?: string;
}

export interface HoldingUpdate {
  quantity?: number;
  avg_buy_price?: number;
  notes?: string;
}

export interface HoldingOut {
  id: number;
  symbol: string;
  company_name?: string | null;
  sector?: string | null;
  quantity: number;
  avg_buy_price: number;
  current_price?: number | null;
  market_value?: number | null;
  cost_basis?: number | null;
  pnl?: number | null;
  pnl_percent?: number | null;
  weight?: number | null;
  notes?: string | null;
  created_at: string;
}

export interface PortfolioSummary {
  total_value: number;
  total_cost: number;
  todays_pnl: number;
  todays_pnl_percent: number;
  total_pnl: number;
  total_pnl_percent: number;
  risk_score: number;
  diversification_score: number;
  holdings: HoldingOut[];
  allocation: Record<string, unknown>[];
  sector_allocation: Record<string, unknown>[];
}

export interface AdvisorResponse {
  diversification_suggestions: string[];
  risk_reduction_ideas: string[];
  rebalancing_suggestions: string[];
  sector_concentration: Record<string, unknown>[];
  expected_volatility: number;
  overall_assessment: string;
}

export interface WatchlistCreate {
  symbol: string;
  company_name?: string;
  is_favorite?: boolean;
  ai_alert_enabled?: boolean;
  notes?: string;
}

export interface WatchlistUpdate {
  is_favorite?: boolean;
  ai_alert_enabled?: boolean;
  notes?: string;
}

export interface WatchlistOut {
  id: number;
  symbol: string;
  company_name?: string | null;
  is_favorite: boolean;
  ai_alert_enabled: boolean;
  ai_alert_status?: string | null;
  notes?: string | null;
  current_price?: number | null;
  change_percent?: number | null;
  created_at: string;
}

export interface SentimentResponse {
  symbol?: string | null;
  positive_pct: number;
  neutral_pct: number;
  negative_pct: number;
  overall_label: string;
  overall_score: number;
  headlines: Record<string, unknown>[];
  ai_summary: string;
  timeline: Record<string, unknown>[];
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  context_symbol?: string;
}

export interface ChatResponse {
  session_id: string;
  reply: string;
  sources: string[];
}

export interface ChatHistoryItem {
  id: number;
  role: string;
  content: string;
  context_symbol?: string | null;
  created_at: string;
}

export interface DashboardAnalytics {
  portfolio_value: number;
  todays_gain_loss: number;
  todays_gain_loss_pct: number;
  ai_market_mood: string;
  ai_market_mood_score: number;
  watchlist_count: number;
  recent_insights: Record<string, unknown>[];
  top_gainers: Record<string, unknown>[];
  top_losers: Record<string, unknown>[];
  heatmap: Record<string, unknown>[];
  market_overview: Record<string, unknown>;
}

export interface SettingsOut {
  theme: string;
  default_timeframe: string;
  preferred_model: string;
  email_alerts: boolean;
  ai_alerts: boolean;
  currency: string;
  timezone: string;
}
