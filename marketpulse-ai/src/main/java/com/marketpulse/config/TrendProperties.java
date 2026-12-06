package com.marketpulse.config;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "app.trend")
public class TrendProperties {

    private VolatilityThresholds metals = new VolatilityThresholds(0.8, 1.5);
    private VolatilityThresholds stocks = new VolatilityThresholds(1.2, 2.2);

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VolatilityThresholds {
        private double lowMax = 0.8;
        private double mediumMax = 1.5;
    }
}
