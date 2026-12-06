package com.marketpulse.service.briefing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketpulse.config.ClaudeProperties;
import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.dto.BriefingSection;
import com.marketpulse.dto.MarketSnapshot;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class ClaudeBriefingGenerator {

    private static final Logger log = LoggerFactory.getLogger(ClaudeBriefingGenerator.class);
    private static final String ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
    private static final String ANTHROPIC_VERSION = "2023-06-01";
    private static final Duration TIMEOUT = Duration.ofSeconds(10);
    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private final ClaudeProperties claudeProperties;
    private final RuleBasedBriefingGenerator ruleBasedBriefingGenerator;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public ClaudeBriefingGenerator(ClaudeProperties claudeProperties,
                                   RuleBasedBriefingGenerator ruleBasedBriefingGenerator,
                                   ObjectMapper objectMapper) {
        this.claudeProperties = claudeProperties;
        this.ruleBasedBriefingGenerator = ruleBasedBriefingGenerator;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public BriefingResponse generate(MarketSnapshot snapshot) {
        String apiKey = claudeProperties.getApiKey();

        if (apiKey == null || apiKey.trim().isEmpty() || "placeholder".equalsIgnoreCase(apiKey.trim())) {
            log.info("Anthropic API key is not configured or placeholder. Falling back to RuleBasedBriefingGenerator.");
            return ruleBasedBriefingGenerator.generate(snapshot);
        }

        try {
            String prompt = buildPrompt(snapshot);
            String requestPayload = buildRequestPayload(prompt);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(ANTHROPIC_URL))
                    .header("x-api-key", apiKey.trim())
                    .header("anthropic-version", ANTHROPIC_VERSION)
                    .header("content-type", "application/json")
                    .timeout(TIMEOUT)
                    .POST(HttpRequest.BodyPublishers.ofString(requestPayload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.warn("Anthropic API returned status {}: {}. Falling back to rules.", response.statusCode(), response.body());
                return ruleBasedBriefingGenerator.generate(snapshot);
            }

            return parseClaudeResponse(response.body(), snapshot);

        } catch (Exception ex) {
            log.warn("Claude briefing generation failed ({}: {}). Falling back to rules.", ex.getClass().getSimpleName(), ex.getMessage());
            return ruleBasedBriefingGenerator.generate(snapshot);
        }
    }

    private String buildPrompt(MarketSnapshot snapshot) throws IOException {
        String snapshotJson = objectMapper.writeValueAsString(snapshot);
        return """
                You are a friendly personal finance assistant writing a daily market pulse update for everyday Indian investors (not Wall Street day traders).
                
                Here is the verified live market data in JSON format:
                %s
                
                CRITICAL INSTRUCTIONS:
                1. Write a short, friendly morning market briefing for a non-expert.
                2. Use ONLY the numbers and percentages provided in the JSON snapshot. Do NOT invent prices, dates, or outside news.
                3. Return ONLY a valid JSON object (no markdown code blocks, no backticks, no extra text) with this exact schema:
                {
                  "headline": "String - punchy friendly title with overall market tone",
                  "sections": [
                    { "title": "Market Overview & Sentiment", "text": "2-3 simple sentences" },
                    { "title": "Gold & Silver in INR", "text": "2 sentences mentioning 10g Gold & 1kg Silver rates" },
                    { "title": "Top Trending Stocks", "text": "2-3 sentences covering the top movers" },
                    { "title": "What to Watch Today", "text": "1-2 constructive sentences" }
                  ]
                }
                """.formatted(snapshotJson);
    }

    private String buildRequestPayload(String prompt) throws IOException {
        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> root = new HashMap<>();
        root.put("model", claudeProperties.getModel() != null ? claudeProperties.getModel() : "claude-sonnet-4-5");
        root.put("max_tokens", claudeProperties.getMaxTokens() > 0 ? claudeProperties.getMaxTokens() : 1024);
        root.put("messages", List.of(message));

        return objectMapper.writeValueAsString(root);
    }

    private BriefingResponse parseClaudeResponse(String responseBody, MarketSnapshot snapshot) throws IOException {
        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode contentArray = root.path("content");

        if (contentArray.isMissingNode() || !contentArray.isArray() || contentArray.isEmpty()) {
            throw new IOException("Missing 'content' array in Claude response");
        }

        String rawText = contentArray.get(0).path("text").asText("");
        String cleanedJson = cleanJsonContent(rawText);

        JsonNode parsed = objectMapper.readTree(cleanedJson);
        String headline = parsed.path("headline").asText("Daily Market Pulse");

        List<BriefingSection> sections = new ArrayList<>();
        JsonNode sectionsNode = parsed.path("sections");
        if (sectionsNode.isArray()) {
            for (JsonNode sec : sectionsNode) {
                sections.add(BriefingSection.builder()
                        .title(sec.path("title").asText(""))
                        .text(sec.path("text").asText(""))
                        .build());
            }
        }

        if (sections.isEmpty()) {
            throw new IOException("No sections parsed from Claude response");
        }

        ZonedDateTime nowIst = ZonedDateTime.now(IST_ZONE);

        return BriefingResponse.builder()
                .date(nowIst.toLocalDate())
                .headline(headline)
                .sections(sections)
                .sentiment(snapshot.getOverallSentiment())
                .sentimentScore(snapshot.getSentimentScore())
                .source("AI")
                .generatedAt(Instant.now())
                .build();
    }

    private String cleanJsonContent(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }
}
