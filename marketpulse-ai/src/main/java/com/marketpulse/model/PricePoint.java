package com.marketpulse.model;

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
public class PricePoint {
    private Instant timestamp;
    private double close;
    private Double open;
    private Double high;
    private Double low;
    private Long volume;

    public PricePoint(Instant timestamp, double close) {
        this.timestamp = timestamp;
        this.close = close;
    }

    public BigDecimal getPrice() {
        return BigDecimal.valueOf(close);
    }

    public void setPrice(BigDecimal price) {
        this.close = price != null ? price.doubleValue() : 0.0;
    }
}
