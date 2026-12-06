package com.marketpulse.service;

import com.marketpulse.client.YahooFinanceClient;
import com.marketpulse.config.AssetProperties;
import com.marketpulse.config.PricingProperties;
import com.marketpulse.dto.MetalsInrResponse;
import com.marketpulse.exception.MarketDataException;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.PricePoint;
import com.marketpulse.model.enums.AssetType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
public class PriceService {

    private static final Logger log = LoggerFactory.getLogger(PriceService.class);

    public static final double TROY_OUNCE_GRAMS = 31.1035;
    private static final long CACHE_TTL_MILLIS = 20_000L;
    private static final long ERROR_LOG_INTERVAL_MILLIS = TimeUnit.MINUTES.toMillis(10);
    public static final String SPOT_PRICE_NOTE = "international spot price converted to INR (local jeweller rates differ)";

    private final YahooFinanceClient yahooFinanceClient;
    private final AssetProperties assetProperties;
    private final PricingProperties pricingProperties;

    private final Map<String, CachedQuote> quoteCache = new ConcurrentHashMap<>();
    private final Map<String, Long> lastErrorLogTimes = new ConcurrentHashMap<>();

    private record CachedQuote(AssetQuote quote, long cachedAtMillis) {}

    public PriceService(YahooFinanceClient yahooFinanceClient,
                        AssetProperties assetProperties,
                        PricingProperties pricingProperties) {
        this.yahooFinanceClient = yahooFinanceClient;
        this.assetProperties = assetProperties;
        this.pricingProperties = pricingProperties;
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

    public AssetQuote getQuote(String symbol) {
        long now = System.currentTimeMillis();
        CachedQuote cached = quoteCache.get(symbol);

        if (cached != null && (now - cached.cachedAtMillis()) < CACHE_TTL_MILLIS) {
            return copyQuote(cached.quote(), cached.quote().isStale());
        }

        try {
            AssetQuote freshQuote = yahooFinanceClient.getQuote(symbol);
            enrichMetadata(freshQuote);
            quoteCache.put(symbol, new CachedQuote(freshQuote, now));
            lastErrorLogTimes.remove(symbol);
            return copyQuote(freshQuote, false);
        } catch (Exception ex) {
            boolean shouldLog = shouldLogFailure(symbol);
            if (shouldLog) {
                log.warn("Failed to fetch fresh quote for symbol {}: {}. Checking cache fallback.", symbol, ex.getMessage());
            }
            if (cached != null) {
                if (shouldLog) {
                    log.info("Returning stale cached quote for symbol {}", symbol);
                }
                AssetQuote staleQuote = copyQuote(cached.quote(), true);
                staleQuote.setStale(true);
                return staleQuote;
            }
            throw new MarketDataException("Unable to fetch quote for symbol " + symbol + " and no cached quote available", ex);
        }
    }

    public List<AssetQuote> getAllQuotes() {
        List<AssetQuote> quotes = new ArrayList<>();

        AssetQuote usdInrQuote = null;
        try {
            usdInrQuote = getQuote(assetProperties.getUsdInr());
            quotes.add(usdInrQuote);
        } catch (Exception ex) {
            if (shouldLogFailure("usdInr")) {
                log.error("Failed to retrieve USD-INR quote: {}", ex.getMessage());
            }
        }

        BigDecimal usdInrRate = usdInrQuote != null ? usdInrQuote.getPrice() : null;

        try {
            AssetQuote goldQuote = getQuote(assetProperties.getGold());
            if (usdInrRate != null && goldQuote.getPrice() != null) {
                BigDecimal inrPrice = calculateGoldPer10gInr(goldQuote.getPrice().doubleValue(), usdInrRate.doubleValue());
                goldQuote.setInrPrice(inrPrice);
                goldQuote.setInrUnit("per 10g");
            }
            quotes.add(goldQuote);
        } catch (Exception ex) {
            if (shouldLogFailure("gold")) {
                log.error("Failed to retrieve Gold quote: {}", ex.getMessage());
            }
        }

        try {
            AssetQuote silverQuote = getQuote(assetProperties.getSilver());
            if (usdInrRate != null && silverQuote.getPrice() != null) {
                BigDecimal inrPrice = calculateSilverPerKgInr(silverQuote.getPrice().doubleValue(), usdInrRate.doubleValue());
                silverQuote.setInrPrice(inrPrice);
                silverQuote.setInrUnit("per 1kg");
            }
            quotes.add(silverQuote);
        } catch (Exception ex) {
            if (shouldLogFailure("silver")) {
                log.error("Failed to retrieve Silver quote: {}", ex.getMessage());
            }
        }

        if (assetProperties.getIndex() != null) {
            try {
                quotes.add(getQuote(assetProperties.getIndex()));
            } catch (Exception ex) {
                if (shouldLogFailure("index_" + assetProperties.getIndex())) {
                    log.error("Failed to retrieve Index quote: {}", ex.getMessage());
                }
            }
        }

        if (assetProperties.getStocks() != null) {
            for (String stockSymbol : assetProperties.getStocks()) {
                try {
                    quotes.add(getQuote(stockSymbol));
                } catch (Exception ex) {
                    if (shouldLogFailure("stock_" + stockSymbol)) {
                        log.error("Failed to retrieve Stock quote for {}: {}", stockSymbol, ex.getMessage());
                    }
                }
            }
        }

        return quotes;
    }

    public MetalsInrResponse getMetalsInr() {
        AssetQuote usdInrQuote = null;
        AssetQuote goldQuote = null;
        AssetQuote silverQuote = null;

        try {
            usdInrQuote = getQuote(assetProperties.getUsdInr());
        } catch (Exception ex) {
            if (shouldLogFailure("metals_usdInr")) {
                log.warn("Failed to get USD/INR quote for metals calculation: {}", ex.getMessage());
            }
        }

        try {
            goldQuote = getQuote(assetProperties.getGold());
        } catch (Exception ex) {
            if (shouldLogFailure("metals_gold")) {
                log.warn("Failed to get Gold quote for metals calculation: {}", ex.getMessage());
            }
        }

        try {
            silverQuote = getQuote(assetProperties.getSilver());
        } catch (Exception ex) {
            if (shouldLogFailure("metals_silver")) {
                log.warn("Failed to get Silver quote for metals calculation: {}", ex.getMessage());
            }
        }

        double usdInr = (usdInrQuote != null && usdInrQuote.getPrice() != null) ? usdInrQuote.getPrice().doubleValue() : 95.0;
        double goldUsdOz = (goldQuote != null && goldQuote.getPrice() != null) ? goldQuote.getPrice().doubleValue() : 0.0;
        double silverUsdOz = (silverQuote != null && silverQuote.getPrice() != null) ? silverQuote.getPrice().doubleValue() : 0.0;

        BigDecimal goldPer10g = goldUsdOz > 0 ? calculateGoldPer10gInr(goldUsdOz, usdInr) : null;
        BigDecimal silverPerKg = silverUsdOz > 0 ? calculateSilverPerKgInr(silverUsdOz, usdInr) : null;

        boolean isStale = (usdInrQuote == null || usdInrQuote.isStale()) ||
                          (goldQuote == null || goldQuote.isStale()) ||
                          (silverQuote == null || silverQuote.isStale());
        Instant latestTimestamp = goldQuote != null && goldQuote.getTimestamp() != null ? goldQuote.getTimestamp() : Instant.now();

        return MetalsInrResponse.builder()
                .goldPer10gInr(goldPer10g)
                .silverPerKgInr(silverPerKg)
                .usdInr(usdInrQuote != null ? usdInrQuote.getPrice() : BigDecimal.valueOf(usdInr))
                .timestamp(latestTimestamp)
                .stale(isStale)
                .note(SPOT_PRICE_NOTE)
                .build();
    }

    public List<PricePoint> getHistory(String symbol, String range, String interval) {
        return yahooFinanceClient.getHistory(symbol, range, interval);
    }

    public BigDecimal calculateGoldPer10gInr(double goldUsdOz, double usdInr) {
        double baseInrPer10g = (goldUsdOz * usdInr / TROY_OUNCE_GRAMS) * 10.0;
        double taxed = applyTaxes(baseInrPer10g);
        return BigDecimal.valueOf(taxed).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal calculateSilverPerKgInr(double silverUsdOz, double usdInr) {
        double baseInrPerKg = (silverUsdOz * usdInr / TROY_OUNCE_GRAMS) * 1000.0;
        double taxed = applyTaxes(baseInrPerKg);
        return BigDecimal.valueOf(taxed).setScale(2, RoundingMode.HALF_UP);
    }

    private double applyTaxes(double baseAmount) {
        double duty = pricingProperties.getImportDutyPercent();
        double gst = pricingProperties.getGstPercent();
        double amount = baseAmount;
        if (duty > 0.0) {
            amount = amount * (1.0 + (duty / 100.0));
        }
        if (gst > 0.0) {
            amount = amount * (1.0 + (gst / 100.0));
        }
        return amount;
    }

    private void enrichMetadata(AssetQuote quote) {
        String sym = quote.getSymbol();
        if (sym == null) {
            return;
        }

        if (sym.equalsIgnoreCase(assetProperties.getGold())) {
            quote.setDisplayName("Gold");
            quote.setAssetType(AssetType.GOLD);
        } else if (sym.equalsIgnoreCase(assetProperties.getSilver())) {
            quote.setDisplayName("Silver");
            quote.setAssetType(AssetType.SILVER);
        } else if (sym.equalsIgnoreCase(assetProperties.getUsdInr())) {
            quote.setDisplayName("USD/INR");
            quote.setAssetType(AssetType.CURRENCY);
        } else if (sym.equalsIgnoreCase(assetProperties.getIndex())) {
            quote.setDisplayName("Nifty 50");
            quote.setAssetType(AssetType.INDEX);
        } else {
            quote.setAssetType(AssetType.STOCK);
            quote.setDisplayName(resolveStockDisplayName(sym));
        }
    }

    private String resolveStockDisplayName(String symbol) {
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

    private AssetQuote copyQuote(AssetQuote original, boolean markStale) {
        return AssetQuote.builder()
                .symbol(original.getSymbol())
                .displayName(original.getDisplayName())
                .assetType(original.getAssetType())
                .price(original.getPrice())
                .currency(original.getCurrency())
                .previousClose(original.getPreviousClose())
                .changePercent(original.getChangePercent())
                .timestamp(original.getTimestamp())
                .inrPrice(original.getInrPrice())
                .inrUnit(original.getInrUnit())
                .marketState(original.getMarketState())
                .stale(markStale)
                .build();
    }
}
