package com.marketpulse.dto;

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
public class MarketSnapshot {
    private MetalSnapshot gold;
    private MetalSnapshot silver;
    private IndexSnapshot nifty50;
    private List<TrendingStock> topTrendingStocks;
    private String overallSentiment;
    private int sentimentScore;
    private Instant capturedAt;
}
