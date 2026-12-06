package com.marketpulse.service;

import com.marketpulse.client.YahooFinanceClient;
import com.marketpulse.config.AssetProperties;
import com.marketpulse.config.TrendProperties;
import com.marketpulse.model.PricePoint;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.model.enums.VolatilityLevel;
import com.marketpulse.service.indicator.IndicatorUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Service
public class TrendService {

    private static final Logger log = LoggerFactory.getLogger(TrendService.class);

    public static final double WEIGHT_PRICE_VS_SMA5 = 0.35;
    public static final double WEIGHT_SMA5_VS_SMA20 = 0.25;
    public static final double WEIGHT_RSI14_DEVIATION = 0.25;
    public static final double WEIGHT_INTRADAY_ROC = 0.15;

    public static final double SCALE_PRICE_VS_SMA5 = 20.0;
    public static final double SCALE_SMA5_VS_SMA20 = 20.0;
    public static final double SCALE_INTRADAY_ROC = 25.0;

    public static final int MOMENTUM_UP_THRESHOLD = 25;
    public static final int MOMENTUM_DOWN_THRESHOLD = -25;

    private static final long CACHE_TTL_MILLIS = 60_000L;
    private static final int DAILY_VOLATILITY_WINDOW = 20;
    private static final int INTRADAY_CANDLES_ROC = 8;
    private static final long PARALLEL_TIMEOUT_SECONDS = 15L;

    private static final long ERROR_LOG_INTERVAL_MILLIS = TimeUnit.MINUTES.toMillis(10);
    private final Map<String, Long> lastErrorLogTimes = new ConcurrentHashMap<>();

    private final YahooFinanceClient yahooFinanceClient;
    private final AssetProperties assetProperties;
    private final TrendProperties trendProperties;

    private final Map<String, CachedTrend> trendCache = new ConcurrentHashMap<>();

    private record CachedTrend(TrendAnalysis analysis, long cachedAtMillis) {}

    public TrendService(YahooFinanceClient yahooFinanceClient,
                        AssetProperties assetProperties,
                        TrendProperties trendProperties) {
        this.yahooFinanceClient = yahooFinanceClient;
        this.assetProperties = assetProperties;
        this.trendProperties = trendProperties;
    }

    private boolean shouldLogFailure(String symbol) {
        long now = System.currentTimeMillis();
        Long last = lastErrorLogTimes.get(symbol);
        if (last == null || (now - last) >= ERROR_LOG_INTERVAL_MILLIS) {
            lastErrorLogTimes.put(symbol, now);
            return true;
        }
        return false;
    }

    public TrendAnalysis analyze(String symbol) {
        long now = System.currentTimeMillis();
        CachedTrend cached = trendCache.get(symbol);

        if (cached != null && (now - cached.cachedAtMillis()) < CACHE_TTL_MILLIS) {
            return copyWithStale(cached.analysis(), cached.analysis().isStale());
        }

        try {
            TrendAnalysis fresh = computeAnalysis(symbol);
            trendCache.put(symbol, new CachedTrend(fresh, now));
            lastErrorLogTimes.remove(symbol);
            return copyWithStale(fresh, false);
        } catch (Exception ex) {
            if (shouldLogFailure(symbol)) {
                log.warn("Failed to calculate trend for symbol {}: {}. Checking cache fallback.", symbol, ex.getMessage());
            }
            if (cached != null) {
                TrendAnalysis staleAnalysis = copyWithStale(cached.analysis(), true);
                staleAnalysis.setStale(true);
                return staleAnalysis;
            }
            return buildFallbackAnalysis(symbol);
        }
    }

    public List<TrendAnalysis> analyzeAll() {
        List<String> symbols = new ArrayList<>();
        if (assetProperties.getGold() != null) symbols.add(assetProperties.getGold());
        if (assetProperties.getSilver() != null) symbols.add(assetProperties.getSilver());
        if (assetProperties.getIndex() != null) symbols.add(assetProperties.getIndex());
        if (assetProperties.getStocks() != null) symbols.addAll(assetProperties.getStocks());

        ExecutorService executor = Executors.newFixedThreadPool(4);
        try {
            List<CompletableFuture<TrendAnalysis>> futures = symbols.stream()
                    .map(sym -> CompletableFuture.supplyAsync(() -> analyze(sym), executor))
                    .toList();

            CompletableFuture<Void> allOf = CompletableFuture.allOf(futures.toArray(new CompletableFuture[0]));

            try {
                allOf.get(PARALLEL_TIMEOUT_SECONDS, TimeUnit.SECONDS);
            } catch (Exception te) {
                log.warn("Parallel trend analysis timed out after {}s; partial or cached results will be gathered", PARALLEL_TIMEOUT_SECONDS);
            }

            return futures.stream()
                    .map(f -> {
                        try {
                            if (f.isDone()) {
                                return f.join();
                            }
                            return null;
                        } catch (Exception e) {
                            return null;
                        }
                    })
                    .filter(res -> res != null)
                    .toList();

        } finally {
            executor.shutdownNow();
        }
    }

    private TrendAnalysis computeAnalysis(String symbol) {
        List<PricePoint> dailyHistory = yahooFinanceClient.getHistory(symbol, "3mo", "1d");
        List<PricePoint> intradayHistory = yahooFinanceClient.getHistory(symbol, "5d", "15m");

        List<Double> dailyCloses = dailyHistory.stream().map(PricePoint::getClose).toList();
        List<Double> intradayCloses = intradayHistory.stream().map(PricePoint::getClose).toList();

        if (dailyCloses.isEmpty()) {
            return buildFallbackAnalysis(symbol);
        }

        double latestPrice = dailyCloses.get(dailyCloses.size() - 1);

        Double sma5Val = IndicatorUtils.sma(dailyCloses, 5).orElse(null);
        Double sma20Val = IndicatorUtils.sma(dailyCloses, 20).orElse(null);
        Double rsi14Val = IndicatorUtils.rsi(dailyCloses, 14).orElse(null);
        Double volStdDev = IndicatorUtils.stdDevOfReturns(dailyCloses, DAILY_VOLATILITY_WINDOW).orElse(0.0);
        Double intradayRoc = IndicatorUtils.roc(intradayCloses, Math.min(INTRADAY_CANDLES_ROC, Math.max(1, intradayCloses.size() - 1))).orElse(0.0);

        double priceVsSma5Component = 0.0;
        if (sma5Val != null && sma5Val > 0.0) {
            double pctDiff = ((latestPrice - sma5Val) / sma5Val) * 100.0;
            priceVsSma5Component = clamp(pctDiff * SCALE_PRICE_VS_SMA5, -100.0, 100.0);
        }

        double sma5VsSma20Component = 0.0;
        if (sma5Val != null && sma20Val != null && sma20Val > 0.0) {
            double pctDiff = ((sma5Val - sma20Val) / sma20Val) * 100.0;
            sma5VsSma20Component = clamp(pctDiff * SCALE_SMA5_VS_SMA20, -100.0, 100.0);
        }

        double rsiComponent = 0.0;
        if (rsi14Val != null) {
            rsiComponent = clamp((rsi14Val - 50.0) * 2.0, -100.0, 100.0);
        }

        double intradayComponent = clamp(intradayRoc * SCALE_INTRADAY_ROC, -100.0, 100.0);

        double rawScore = (WEIGHT_PRICE_VS_SMA5 * priceVsSma5Component) +
                          (WEIGHT_SMA5_VS_SMA20 * sma5VsSma20Component) +
                          (WEIGHT_RSI14_DEVIATION * rsiComponent) +
                          (WEIGHT_INTRADAY_ROC * intradayComponent);

        int momentumScore = (int) Math.round(clamp(rawScore, -100.0, 100.0));

        TrendDirection direction = TrendDirection.SIDEWAYS;
        if (momentumScore > MOMENTUM_UP_THRESHOLD) {
            direction = TrendDirection.UP;
        } else if (momentumScore < MOMENTUM_DOWN_THRESHOLD) {
            direction = TrendDirection.DOWN;
        }

        VolatilityLevel volLevel = resolveVolatilityLevel(symbol, volStdDev);
        String summary = buildSummary(symbol, direction, volLevel);

        return TrendAnalysis.builder()
                .symbol(symbol)
                .shortTermTrend(direction)
                .momentumScore(momentumScore)
                .volatilityPercent(BigDecimal.valueOf(volStdDev).setScale(2, RoundingMode.HALF_UP))
                .volatilityLevel(volLevel)
                .sma5(sma5Val != null ? BigDecimal.valueOf(sma5Val).setScale(2, RoundingMode.HALF_UP) : null)
                .sma20(sma20Val != null ? BigDecimal.valueOf(sma20Val).setScale(2, RoundingMode.HALF_UP) : null)
                .rsi14(rsi14Val != null ? BigDecimal.valueOf(rsi14Val).setScale(2, RoundingMode.HALF_UP) : null)
                .dataPoints(dailyCloses.size())
                .generatedAt(Instant.now())
                .summary(summary)
                .stale(false)
                .build();
    }

    private VolatilityLevel resolveVolatilityLevel(String symbol, double volPercent) {
        boolean isMetal = symbol.equalsIgnoreCase(assetProperties.getGold()) ||
                          symbol.equalsIgnoreCase(assetProperties.getSilver());

        TrendProperties.VolatilityThresholds thresholds = isMetal
                ? trendProperties.getMetals()
                : trendProperties.getStocks();

        if (volPercent < thresholds.getLowMax()) {
            return VolatilityLevel.LOW;
        } else if (volPercent < thresholds.getMediumMax()) {
            return VolatilityLevel.MEDIUM;
        } else {
            return VolatilityLevel.HIGH;
        }
    }

    private String buildSummary(String symbol, TrendDirection direction, VolatilityLevel volLevel) {
        String displayName = resolveDisplayName(symbol);
        String trendText = switch (direction) {
            case UP -> "trending up";
            case DOWN -> "trending down";
            case SIDEWAYS -> "moving sideways";
        };

        String volText = switch (volLevel) {
            case LOW -> "low volatility";
            case MEDIUM -> "moderate volatility";
            case HIGH -> "high volatility";
        };

        return displayName + " is " + trendText + " with " + volText;
    }

    private String resolveDisplayName(String symbol) {
        if (symbol.equalsIgnoreCase(assetProperties.getGold())) return "Gold";
        if (symbol.equalsIgnoreCase(assetProperties.getSilver())) return "Silver";
        if (symbol.equalsIgnoreCase(assetProperties.getIndex())) return "Nifty 50";
        return switch (symbol.toUpperCase()) {
            case "RELIANCE.NS" -> "Reliance";
            case "TCS.NS" -> "TCS";
            case "INFY.NS" -> "Infosys";
            case "HDFCBANK.NS" -> "HDFC Bank";
            case "ICICIBANK.NS" -> "ICICI Bank";
            case "TMPV.NS", "TATAMOTORS.NS" -> "Tata Motors";
            case "TATASTEEL.NS" -> "Tata Steel";
            case "SBIN.NS" -> "SBI";
            case "ITC.NS" -> "ITC";
            default -> symbol;
        };
    }

    private TrendAnalysis buildFallbackAnalysis(String symbol) {
        return TrendAnalysis.builder()
                .symbol(symbol)
                .shortTermTrend(TrendDirection.SIDEWAYS)
                .momentumScore(0)
                .volatilityPercent(BigDecimal.ZERO)
                .volatilityLevel(VolatilityLevel.MEDIUM)
                .dataPoints(0)
                .generatedAt(Instant.now())
                .summary("Not enough data for " + resolveDisplayName(symbol))
                .stale(true)
                .build();
    }

    private double clamp(double value, double min, double max) {
        return Math.max(min, Math.min(max, value));
    }

    private TrendAnalysis copyWithStale(TrendAnalysis original, boolean markStale) {
        return TrendAnalysis.builder()
                .symbol(original.getSymbol())
                .shortTermTrend(original.getShortTermTrend())
                .momentumScore(original.getMomentumScore())
                .volatilityPercent(original.getVolatilityPercent())
                .volatilityLevel(original.getVolatilityLevel())
                .sma5(original.getSma5())
                .sma20(original.getSma20())
                .rsi14(original.getRsi14())
                .dataPoints(original.getDataPoints())
                .generatedAt(original.getGeneratedAt())
                .summary(original.getSummary())
                .stale(markStale)
                .build();
    }
}
