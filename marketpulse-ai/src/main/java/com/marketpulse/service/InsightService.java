package com.marketpulse.service;

import com.marketpulse.dto.AlertResponse;
import com.marketpulse.dto.Insight;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.AlertStatus;
import com.marketpulse.model.enums.InsightSeverity;
import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.entity.BriefingEntity;
import com.marketpulse.repository.BriefingRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class InsightService {

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private final AlertService alertService;
    private final TrendService trendService;
    private final BriefingRepository briefingRepository;

    public InsightService(AlertService alertService,
                          TrendService trendService,
                          BriefingRepository briefingRepository) {
        this.alertService = alertService;
        this.trendService = trendService;
        this.briefingRepository = briefingRepository;
    }

    public List<Insight> getInsights() {
        List<Insight> insights = new ArrayList<>();
        Instant now = Instant.now();

        List<AlertResponse> allAlerts = alertService.listAlerts(null);
        LocalDate todayIst = ZonedDateTime.now(IST_ZONE).toLocalDate();
        BriefingEntity todayEntity = null;
        try {
            todayEntity = briefingRepository.findByDate(todayIst).orElse(null);
        } catch (Exception ignored) {
        }

        boolean hasBelowStockAlerts = false;

        for (AlertResponse alert : allAlerts) {
            if (alert.getStatus() == AlertStatus.TRIGGERED) {
                if (alert.getTriggeredAt() != null &&
                        Duration.between(alert.getTriggeredAt(), now).toHours() < 24) {

                    String recAction = alert.getRecommendationAction() != null
                            ? alert.getRecommendationAction().name()
                            : "REVIEW";

                    String msg = String.format("Alert for %s triggered at ₹%,.2f (%s target of ₹%,.2f). Action: %s. %s",
                            alert.getSymbol(),
                            alert.getTriggeredPrice() != null ? alert.getTriggeredPrice().doubleValue() : 0.0,
                            alert.getCondition(),
                            alert.getTargetPrice().doubleValue(),
                            recAction,
                            alert.getRecommendationText() != null ? alert.getRecommendationText() : "");

                    insights.add(Insight.builder()
                            .type("ALERT_TRIGGERED")
                            .severity(InsightSeverity.ACTION)
                            .symbol(alert.getSymbol())
                            .message(msg.trim())
                            .alertId(alert.getId())
                            .createdAt(alert.getTriggeredAt())
                            .build());
                }
                continue;
            }

            if (alert.getStatus() == AlertStatus.ACTIVE) {
                if (alert.getCondition() == AlertCondition.BELOW && !alert.getSymbol().contains("=")) {
                    hasBelowStockAlerts = true;
                }

                BigDecimal distancePct = alert.getDistancePercent();
                if (distancePct == null) {
                    continue;
                }

                double dist = distancePct.doubleValue();
                TrendAnalysis trend = trendService.analyze(alert.getSymbol());
                TrendDirection direction = trend != null ? trend.getShortTermTrend() : TrendDirection.SIDEWAYS;

                boolean movingToward = isTrendMovingToward(alert.getCondition(), direction);

                if (dist <= 2.0 && movingToward) {
                    String msg = String.format("Your alert on %s (%s ₹%,.2f %s) is within %.2f%% of triggering, and current momentum is trending %s.",
                            alert.getSymbol(),
                            alert.getCondition().name().toLowerCase(),
                            alert.getTargetPrice().doubleValue(),
                            alert.getUnit(),
                            dist,
                            direction.name().toLowerCase());

                    insights.add(Insight.builder()
                            .type("ALERT_APPROACHING")
                            .severity(InsightSeverity.WATCH)
                            .symbol(alert.getSymbol())
                            .message(msg)
                            .alertId(alert.getId())
                            .createdAt(now)
                            .build());
                } else if (dist <= 2.0 && !movingToward) {
                    String msg = String.format("Your alert on %s (%s ₹%,.2f %s) is close (%.2f%% away), but the asset is currently trending %s (away from target).",
                            alert.getSymbol(),
                            alert.getCondition().name().toLowerCase(),
                            alert.getTargetPrice().doubleValue(),
                            alert.getUnit(),
                            dist,
                            direction.name().toLowerCase());

                    insights.add(Insight.builder()
                            .type("ALERT_DIVERGING")
                            .severity(InsightSeverity.INFO)
                            .symbol(alert.getSymbol())
                            .message(msg)
                            .alertId(alert.getId())
                            .createdAt(now)
                            .build());
                }
            }
        }

        if (todayEntity != null && "BEARISH".equalsIgnoreCase(todayEntity.getSentiment()) && hasBelowStockAlerts) {
            insights.add(Insight.builder()
                    .type("MARKET_SENTIMENT_ALIGNMENT")
                    .severity(InsightSeverity.INFO)
                    .symbol("MARKET")
                    .message("Market mood is bearish today (score " + todayEntity.getSentimentScore() + "); your buy-below stock alerts may trigger sooner.")
                    .alertId(null)
                    .createdAt(now)
                    .build());
        }

        return insights;
    }

    private boolean isTrendMovingToward(AlertCondition condition, TrendDirection direction) {
        if (condition == AlertCondition.BELOW && direction == TrendDirection.DOWN) {
            return true;
        }
        if (condition == AlertCondition.ABOVE && direction == TrendDirection.UP) {
            return true;
        }
        return false;
    }
}
