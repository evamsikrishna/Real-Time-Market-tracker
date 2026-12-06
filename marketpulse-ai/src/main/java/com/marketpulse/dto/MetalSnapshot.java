package com.marketpulse.dto;

import com.marketpulse.model.enums.TrendDirection;
import com.marketpulse.model.enums.VolatilityLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MetalSnapshot {
    private String name;
    private String symbol;
    private BigDecimal inrPrice;
    private String inrUnit;
    private BigDecimal changePercent;
    private TrendDirection trend;
    private VolatilityLevel volatility;
}
