package com.marketpulse.model;

import com.marketpulse.model.enums.AssetType;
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
public class AssetQuote {
    private String symbol;
    private String displayName;
    private AssetType assetType;
    private BigDecimal price;
    private String currency;
    private BigDecimal previousClose;
    private BigDecimal changePercent;
    private Instant timestamp;

    // Optional fields for metals & local currency conversions
    private BigDecimal inrPrice;
    private String inrUnit;

    // Reliability & market schedule indicators
    private String marketState;
    private boolean stale;
}
