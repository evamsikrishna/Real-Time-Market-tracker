package com.marketpulse.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "app.tracker.symbols")
public class AssetProperties {
    private String gold;
    private String silver;
    private String usdInr;
    private List<String> stocks;
    private String index;
}
