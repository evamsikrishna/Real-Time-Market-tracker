package com.marketpulse.controller;

import com.marketpulse.dto.AlertResponse;
import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.dto.DashboardResponse;
import com.marketpulse.dto.Insight;
import com.marketpulse.dto.MetalsInrResponse;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.AlertStatus;
import com.marketpulse.service.AlertService;
import com.marketpulse.service.BriefingService;
import com.marketpulse.service.InsightService;
import com.marketpulse.service.PriceService;
import com.marketpulse.service.TrendService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private static final Logger log = LoggerFactory.getLogger(DashboardController.class);

    private final PriceService priceService;
    private final TrendService trendService;
    private final AlertService alertService;
    private final BriefingService briefingService;
    private final InsightService insightService;

    public DashboardController(PriceService priceService,
                               TrendService trendService,
                               AlertService alertService,
                               BriefingService briefingService,
                               InsightService insightService) {
        this.priceService = priceService;
        this.trendService = trendService;
        this.alertService = alertService;
        this.briefingService = briefingService;
        this.insightService = insightService;
    }

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard() {
        List<AssetQuote> quotes;
        try {
            quotes = priceService.getAllQuotes();
        } catch (Exception ex) {
            log.warn("Failed to fetch quotes for dashboard: {}", ex.getMessage());
            quotes = new ArrayList<>();
        }

        MetalsInrResponse metalsInr;
        try {
            metalsInr = priceService.getMetalsInr();
        } catch (Exception ex) {
            log.warn("Failed to fetch metals INR for dashboard: {}", ex.getMessage());
            metalsInr = null;
        }

        List<TrendAnalysis> trends;
        try {
            trends = trendService.analyzeAll();
        } catch (Exception ex) {
            log.warn("Failed to fetch trends for dashboard: {}", ex.getMessage());
            trends = new ArrayList<>();
        }

        List<AlertResponse> activeAlerts;
        try {
            activeAlerts = alertService.listAlerts(AlertStatus.ACTIVE);
        } catch (Exception ex) {
            log.warn("Failed to fetch active alerts for dashboard: {}", ex.getMessage());
            activeAlerts = new ArrayList<>();
        }

        List<AlertResponse> recentTriggered;
        try {
            recentTriggered = alertService.listAlerts(AlertStatus.TRIGGERED);
        } catch (Exception ex) {
            log.warn("Failed to fetch recent triggered alerts for dashboard: {}", ex.getMessage());
            recentTriggered = new ArrayList<>();
        }

        BriefingResponse briefing;
        try {
            briefing = briefingService.getToday();
        } catch (Exception ex) {
            log.warn("Failed to fetch today briefing for dashboard: {}", ex.getMessage());
            briefing = null;
        }

        List<Insight> insights;
        try {
            insights = insightService.getInsights();
        } catch (Exception ex) {
            log.warn("Failed to fetch insights for dashboard: {}", ex.getMessage());
            insights = new ArrayList<>();
        }

        String marketState = (quotes != null ? quotes.stream() : java.util.stream.Stream.<AssetQuote>empty())
                .map(AssetQuote::getMarketState)
                .filter(s -> s != null && !s.isBlank())
                .findFirst()
                .orElse("CLOSED");

        DashboardResponse response = DashboardResponse.builder()
                .quotes(quotes != null ? quotes : List.of())
                .metalsInr(metalsInr)
                .trends(trends != null ? trends : List.of())
                .activeAlerts(activeAlerts != null ? activeAlerts : List.of())
                .recentTriggered(recentTriggered != null ? recentTriggered : List.of())
                .briefing(briefing)
                .insights(insights != null ? insights : List.of())
                .marketState(marketState)
                .serverTime(Instant.now())
                .build();

        return ResponseEntity.ok(response);
    }
}
