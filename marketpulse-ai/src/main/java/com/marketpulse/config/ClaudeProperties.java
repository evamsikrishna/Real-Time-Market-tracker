package com.marketpulse.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "app.ai.anthropic")
public class ClaudeProperties {
    private String apiKey = "placeholder";
    private String model = "claude-sonnet-4-5";
    private int maxTokens = 1024;
}
