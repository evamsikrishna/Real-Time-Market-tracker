package com.marketpulse.dto;

import com.marketpulse.model.AssetQuote;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PricesResponse {
    private List<AssetQuote> quotes;
    private MetalsInrResponse metalsInr;
}
