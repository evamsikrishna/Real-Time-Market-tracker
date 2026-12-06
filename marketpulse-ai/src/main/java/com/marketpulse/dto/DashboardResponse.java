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
public class DashboardResponse {
    private List<AssetQuote> quotes;
    private MetalsInrResponse metalsInr;
    private List<TrendAnalysis> trends;
    private List<AlertResponse> activeAlerts;
    private List<AlertResponse> recentTriggered;
    private BriefingResponse briefing;
    private List<Insight> insights;
    private String marketState;
    private Instant serverTime;
}
