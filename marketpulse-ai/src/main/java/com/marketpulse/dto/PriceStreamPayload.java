package com.marketpulse.dto;

import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.TrendAnalysis;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriceStreamPayload {
    private List<AssetQuote> quotes;
    private MetalsInrResponse metalsInr;
    private List<TrendAnalysis> trends;
    private String marketState;
    private Instant timestamp;
}
