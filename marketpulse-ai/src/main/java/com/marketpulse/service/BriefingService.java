package com.marketpulse.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketpulse.config.AssetProperties;
import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.dto.BriefingSection;
import com.marketpulse.dto.IndexSnapshot;
import com.marketpulse.dto.Insight;
import com.marketpulse.dto.MarketSnapshot;
import com.marketpulse.dto.MetalSnapshot;
import com.marketpulse.dto.TrendingStock;
import com.marketpulse.entity.BriefingEntity;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.repository.BriefingRepository;
import com.marketpulse.service.briefing.ClaudeBriefingGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class BriefingService {

    private static final Logger log = LoggerFactory.getLogger(BriefingService.class);
    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private final PriceService priceService;
    private final TrendService trendService;
    private final ClaudeBriefingGenerator claudeBriefingGenerator;
    private final BriefingRepository briefingRepository;
    private final AssetProperties assetProperties;
    private final ObjectMapper objectMapper;
    private final InsightService insightService;

    public BriefingService(PriceService priceService,
                           TrendService trendService,
                           ClaudeBriefingGenerator claudeBriefingGenerator,
                           BriefingRepository briefingRepository,
                           AssetProperties assetProperties,
                           ObjectMapper objectMapper,
                           InsightService insightService) {
        this.priceService = priceService;
        this.trendService = trendService;
        this.claudeBriefingGenerator = claudeBriefingGenerator;
        this.briefingRepository = briefingRepository;
        this.assetProperties = assetProperties;
        this.objectMapper = objectMapper;
        this.insightService = insightService;
    }

    @Transactional
    public BriefingResponse getToday() {
        LocalDate todayIst = ZonedDateTime.now(IST_ZONE).toLocalDate();
        Optional<BriefingEntity> existing = briefingRepository.findByDate(todayIst);

        if (existing.isPresent()) {
            return mapEntityToResponse(existing.get());
        }

        return generateAndSave();
    }

    @Transactional
    public BriefingResponse generateAndSave() {
        LocalDate todayIst = ZonedDateTime.now(IST_ZONE).toLocalDate();
        MarketSnapshot snapshot = assembleSnapshot();
        BriefingResponse generated = claudeBriefingGenerator.generate(snapshot);

        appendAlertsOverlapSection(generated);

        String jsonBody;
        try {
            jsonBody = objectMapper.writeValueAsString(generated.getSections());
        } catch (JsonProcessingException e) {
            jsonBody = "[]";
        }

        BriefingEntity entity = briefingRepository.findByDate(todayIst).orElse(new BriefingEntity());
        entity.setDate(todayIst);
        entity.setHeadline(generated.getHeadline());
        entity.setJsonBody(jsonBody);
        entity.setSentiment(generated.getSentiment());
        entity.setSentimentScore(generated.getSentimentScore());
        entity.setSource(generated.getSource());
        entity.setGeneratedAt(Instant.now());

        BriefingEntity saved = briefingRepository.save(entity);
        generated.setId(saved.getId());
        return generated;
    }

    @Transactional(readOnly = true)
    public List<BriefingResponse> getHistory(int limit) {
        List<BriefingEntity> briefings = briefingRepository.findTop7ByOrderByDateDesc();
        return briefings.stream()
                .limit(Math.max(1, limit))
                .map(this::mapEntityToResponse)
                .toList();
    }

    private void appendAlertsOverlapSection(BriefingResponse briefing) {
        try {
            List<Insight> insights = insightService.getInsights();
            if (insights != null && !insights.isEmpty()) {
                StringBuilder sb = new StringBuilder();
                for (Insight in : insights) {
                    sb.append("• ").append(in.getMessage()).append("\n");
                }
                List<BriefingSection> sections = new ArrayList<>(briefing.getSections());
                sections.add(BriefingSection.builder()
                        .title("Your Alerts in Focus")
                        .text(sb.toString().trim())
                        .build());
                briefing.setSections(sections);
            }
        } catch (Exception ex) {
            log.warn("Could not append alert overlap section to briefing: {}", ex.getMessage());
        }
    }

    public MarketSnapshot assembleSnapshot() {
        List<AssetQuote> allQuotes = priceService.getAllQuotes();

        MetalSnapshot goldSnap = null;
        Optional<AssetQuote> goldOpt = allQuotes.stream()
                .filter(q -> q.getSymbol().equalsIgnoreCase(assetProperties.getGold()))
                .findFirst();
        if (goldOpt.isPresent()) {
            AssetQuote q = goldOpt.get();
            TrendAnalysis t = trendService.analyze(q.getSymbol());
            goldSnap = MetalSnapshot.builder()
                    .name("Gold")
                    .symbol(q.getSymbol())
                    .inrPrice(q.getInrPrice())
                    .inrUnit("per 10g")
                    .changePercent(q.getChangePercent())
                    .trend(t.getShortTermTrend())
                    .volatility(t.getVolatilityLevel())
                    .build();
        }

        MetalSnapshot silverSnap = null;
        Optional<AssetQuote> silverOpt = allQuotes.stream()
                .filter(q -> q.getSymbol().equalsIgnoreCase(assetProperties.getSilver()))
                .findFirst();
        if (silverOpt.isPresent()) {
            AssetQuote q = silverOpt.get();
            TrendAnalysis t = trendService.analyze(q.getSymbol());
            silverSnap = MetalSnapshot.builder()
                    .name("Silver")
                    .symbol(q.getSymbol())
                    .inrPrice(q.getInrPrice())
                    .inrUnit("per 1kg")
                    .changePercent(q.getChangePercent())
                    .trend(t.getShortTermTrend())
                    .volatility(t.getVolatilityLevel())
                    .build();
        }

        IndexSnapshot niftySnap = null;
        Optional<AssetQuote> indexOpt = allQuotes.stream()
                .filter(q -> q.getSymbol().equalsIgnoreCase(assetProperties.getIndex()))
                .findFirst();
        int niftyMomentum = 0;
        if (indexOpt.isPresent()) {
            AssetQuote q = indexOpt.get();
            TrendAnalysis t = trendService.analyze(q.getSymbol());
            niftyMomentum = t.getMomentumScore() != null ? t.getMomentumScore() : 0;
            niftySnap = IndexSnapshot.builder()
                    .name("Nifty 50")
                    .symbol(q.getSymbol())
                    .price(q.getPrice())
                    .changePercent(q.getChangePercent())
                    .momentumScore(niftyMomentum)
                    .trend(t.getShortTermTrend())
                    .build();
        }

        List<TrendingStock> evaluatedStocks = new ArrayList<>();
        List<String> stockSymbols = assetProperties.getStocks() != null ? assetProperties.getStocks() : List.of();

        for (String sym : stockSymbols) {
            Optional<AssetQuote> stockQuoteOpt = allQuotes.stream()
                    .filter(q -> q.getSymbol().equalsIgnoreCase(sym))
                    .findFirst();

            if (stockQuoteOpt.isPresent()) {
                AssetQuote sq = stockQuoteOpt.get();
                TrendAnalysis st = trendService.analyze(sym);

                int mom = st.getMomentumScore() != null ? st.getMomentumScore() : 0;
                double chg = sq.getChangePercent() != null ? sq.getChangePercent().doubleValue() : 0.0;

                double rankScore = (Math.abs(mom) * 0.6) + (Math.abs(chg) * 4.0) + (mom > 0 ? 15.0 : 0.0);

                evaluatedStocks.add(TrendingStock.builder()
                        .symbol(sq.getSymbol())
                        .displayName(sq.getDisplayName())
                        .price(sq.getPrice())
                        .changePercent(sq.getChangePercent())
                        .momentumScore(mom)
                        .trend(st.getShortTermTrend())
                        .compositeRankScore(rankScore)
                        .build());
            }
        }

        List<TrendingStock> top3 = rankTop3TrendingStocks(evaluatedStocks);

        int sentimentScore = calculateSentimentScore(niftyMomentum, evaluatedStocks);
        String sentimentCategory;
        if (sentimentScore > 20) {
            sentimentCategory = "BULLISH";
        } else if (sentimentScore < -20) {
            sentimentCategory = "BEARISH";
        } else {
            sentimentCategory = "NEUTRAL";
        }

        return MarketSnapshot.builder()
                .gold(goldSnap)
                .silver(silverSnap)
                .nifty50(niftySnap)
                .topTrendingStocks(top3)
                .overallSentiment(sentimentCategory)
                .sentimentScore(sentimentScore)
                .capturedAt(Instant.now())
                .build();
    }

    public List<TrendingStock> rankTop3TrendingStocks(List<TrendingStock> stocks) {
        return stocks.stream()
                .sorted(Comparator.comparingDouble(TrendingStock::getCompositeRankScore).reversed())
                .limit(3)
                .toList();
    }

    public int calculateSentimentScore(int niftyMomentum, List<TrendingStock> stocks) {
        if (stocks == null || stocks.isEmpty()) {
            return Math.max(-100, Math.min(100, niftyMomentum));
        }

        int upCount = 0;
        int downCount = 0;
        double momentumSum = 0.0;

        for (TrendingStock s : stocks) {
            if (s.getTrend() == TrendDirection.UP) upCount++;
            if (s.getTrend() == TrendDirection.DOWN) downCount++;
            momentumSum += s.getMomentumScore() != null ? s.getMomentumScore() : 0;
        }

        double breadthPct = ((double) (upCount - downCount) / stocks.size()) * 100.0;
        double avgStockMomentum = momentumSum / stocks.size();

        double blended = (0.50 * niftyMomentum) + (0.30 * breadthPct) + (0.20 * avgStockMomentum);
        return (int) Math.round(Math.max(-100.0, Math.min(100.0, blended)));
    }

    private BriefingResponse mapEntityToResponse(BriefingEntity entity) {
        List<BriefingSection> sections;
        try {
            sections = objectMapper.readValue(entity.getJsonBody(), new TypeReference<>() {});
        } catch (Exception e) {
            sections = List.of();
        }

        return BriefingResponse.builder()
                .id(entity.getId())
                .date(entity.getDate())
                .headline(entity.getHeadline())
                .sections(sections)
                .sentiment(entity.getSentiment())
                .sentimentScore(entity.getSentimentScore())
                .source(entity.getSource())
                .generatedAt(entity.getGeneratedAt())
                .build();
    }
}
