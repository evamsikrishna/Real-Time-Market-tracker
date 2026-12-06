package com.marketpulse.service;

import com.marketpulse.entity.AlertEntity;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.Recommendation;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.ActionType;
import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.PriceUnit;
import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.model.enums.VolatilityLevel;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RecommendationEngineTest {

    private RecommendationEngine engine;
    private AssetQuote dummyQuote;

    @BeforeEach
    void setUp() {
        engine = new RecommendationEngine();
        dummyQuote = AssetQuote.builder()
                .symbol("RELIANCE.NS")
                .price(BigDecimal.valueOf(2500.0))
                .build();
    }

    @Test
    @DisplayName("Scenario 1: BELOW alert, strong downward momentum -> WAIT")
    void testBelowAlertStrongDownMomentum() {
        AlertEntity alert = AlertEntity.builder()
                .symbol("RELIANCE.NS")
                .condition(AlertCondition.BELOW)
                .targetPrice(BigDecimal.valueOf(2500.0))
                .unit(PriceUnit.INR_SHARE)
                .build();

        TrendAnalysis trend = TrendAnalysis.builder()
                .shortTermTrend(TrendDirection.DOWN)
                .momentumScore(-55)
                .rsi14(BigDecimal.valueOf(42.0))
                .volatilityLevel(VolatilityLevel.MEDIUM)
                .build();

        Recommendation rec = engine.recommend(alert, dummyQuote, trend);

        assertEquals(ActionType.WAIT, rec.getAction());
        assertEquals(80, rec.getConfidence());
    }

    @Test
    @DisplayName("Scenario 2: BELOW alert, oversold RSI < 35 -> BUY_NOW")
    void testBelowAlertOversold() {
        AlertEntity alert = AlertEntity.builder()
                .symbol("RELIANCE.NS")
                .condition(AlertCondition.BELOW)
                .targetPrice(BigDecimal.valueOf(2500.0))
                .unit(PriceUnit.INR_SHARE)
                .build();

        TrendAnalysis trend = TrendAnalysis.builder()
                .shortTermTrend(TrendDirection.SIDEWAYS)
                .momentumScore(-20)
                .rsi14(BigDecimal.valueOf(28.5))
                .volatilityLevel(VolatilityLevel.LOW)
                .build();

        Recommendation rec = engine.recommend(alert, dummyQuote, trend);

        assertEquals(ActionType.BUY_NOW, rec.getAction());
        assertEquals(85, rec.getConfidence());
    }
}
