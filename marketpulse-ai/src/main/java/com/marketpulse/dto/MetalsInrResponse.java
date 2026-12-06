package com.marketpulse.dto;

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
public class MetalsInrResponse {
    private BigDecimal goldPer10gInr;
    private BigDecimal silverPerKgInr;
    private BigDecimal usdInr;
    private Instant timestamp;
    private boolean stale;
    private String note;
}
