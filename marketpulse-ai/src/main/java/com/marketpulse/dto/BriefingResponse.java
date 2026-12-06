package com.marketpulse.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BriefingResponse {
    private Long id;
    private LocalDate date;
    private String headline;
    private List<BriefingSection> sections;
    private String sentiment;
    private int sentimentScore;
    private String source;
    private Instant generatedAt;
}
