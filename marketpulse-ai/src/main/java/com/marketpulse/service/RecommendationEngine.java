package com.marketpulse.service;

import com.marketpulse.entity.AlertEntity;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.Recommendation;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.ActionType;
import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.model.enums.VolatilityLevel;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class RecommendationEngine {

    public static final String DISCLAIMER = "Educational insight, not financial advice.";

    public Recommendation recommend(AlertEntity alert, AssetQuote quote, TrendAnalysis trend) {
        if (alert == null) {
            throw new IllegalArgumentException("AlertEntity must not be null");
        }

        AlertCondition condition = alert.getCondition();
        TrendDirection direction = trend != null ? trend.getShortTermTrend() : TrendDirection.SIDEWAYS;
        int momentum = trend != null && trend.getMomentumScore() != null ? trend.getMomentumScore() : 0;
        double rsi = (trend != null && trend.getRsi14() != null) ? trend.getRsi14().doubleValue() : 50.0;
        VolatilityLevel volLevel = trend != null ? trend.getVolatilityLevel() : VolatilityLevel.MEDIUM;

        ActionType action;
        int baseConfidence;
        List<String> reasons = new ArrayList<>();

        if (condition == AlertCondition.BELOW) {
            if (direction == TrendDirection.DOWN && momentum < -40) {
                action = ActionType.WAIT;
                baseConfidence = 80;
                reasons.add("Price has dropped to your target, but downward momentum remains strong.");
                reasons.add("The asset is still falling; waiting may yield a better entry price.");
            } else if (direction == TrendDirection.UP || rsi < 35.0) {
                action = ActionType.BUY_NOW;
                baseConfidence = 85;
                if (rsi < 35.0) {
                    reasons.add(String.format("Asset is heavily oversold with RSI at %.1f near target price.", rsi));
                } else {
                    reasons.add("Price hit your target level while short-term trend is already bouncing upward.");
                }
                reasons.add("Strong technical support suggests a favorable risk-to-reward entry.");
            } else {
                action = ActionType.BUY_NOW;
                baseConfidence = 65;
                reasons.add("Target entry price has been reached with market moving sideways.");
                reasons.add("Momentum is stable; suitable for regular accumulation.");
            }
        } else {
            if (direction == TrendDirection.UP && momentum > 40 && rsi < 70.0) {
                action = ActionType.WAIT;
                baseConfidence = 80;
                reasons.add("Price hit your target level, but upward momentum is currently very strong.");
                reasons.add(String.format("RSI is healthy (%.1f); holding longer could capture further upside.", rsi));
            } else if (rsi >= 70.0 || direction == TrendDirection.DOWN) {
                action = ActionType.SELL_NOW;
                baseConfidence = 85;
                if (rsi >= 70.0) {
                    reasons.add(String.format("Asset has reached target price and entered overbought territory (RSI %.1f).", rsi));
                } else {
                    reasons.add("Target price reached while momentum is turning downward.");
                }
                reasons.add("Favorable profit-booking opportunity before potential mean reversion.");
            } else {
                action = ActionType.HOLD;
                baseConfidence = 65;
                reasons.add("Target price reached amid moderate sideways trading.");
                reasons.add("Hold current position and trail stops as market consolidates.");
            }
        }

        int confidence = baseConfidence;
        if (volLevel == VolatilityLevel.HIGH) {
            confidence -= 15;
            reasons.add("High market volatility detected; confidence adjusted downward.");
        }

        confidence = Math.max(0, Math.min(100, confidence));

        return Recommendation.builder()
                .action(action)
                .confidence(confidence)
                .reasons(reasons)
                .disclaimer(DISCLAIMER)
                .build();
    }
}
