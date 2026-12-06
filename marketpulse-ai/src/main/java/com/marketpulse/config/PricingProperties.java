package com.marketpulse.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "app.pricing")
public class PricingProperties {
    private double importDutyPercent = 0.0;
    private double gstPercent = 0.0;
}
