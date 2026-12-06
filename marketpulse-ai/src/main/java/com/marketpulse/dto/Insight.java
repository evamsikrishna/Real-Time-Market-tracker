package com.marketpulse.dto;

import com.marketpulse.model.enums.InsightSeverity;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Insight {
    private String type;
    private InsightSeverity severity;
    private String symbol;
    private String message;
    private Long alertId;
    private Instant createdAt;
}
