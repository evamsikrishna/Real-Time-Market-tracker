package com.marketpulse.model;

import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.model.enums.VolatilityLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrendAnalysis {
    private String symbol;
    private TrendDirection shortTermTrend;
    private Integer momentumScore; // Clamped to -100..100
    private BigDecimal volatilityPercent;
    private VolatilityLevel volatilityLevel;
    private BigDecimal sma5;
    private BigDecimal sma20;
    private BigDecimal rsi14;

    // Metadata & summaries
    private int dataPoints;
    private Instant generatedAt;
    private String summary;
    private boolean stale;
}
