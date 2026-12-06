package com.marketpulse.dto;

import com.marketpulse.model.enums.TrendDirection;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrendingStock {
    private String symbol;
    private String displayName;
    private BigDecimal price;
    private BigDecimal changePercent;
    private Integer momentumScore;
    private TrendDirection trend;
    private double compositeRankScore;
}
