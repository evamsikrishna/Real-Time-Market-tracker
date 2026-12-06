package com.marketpulse.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketpulse.exception.MarketDataException;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.PricePoint;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Component
public class YahooFinanceClientImpl implements YahooFinanceClient {

    private static final String BASE_URL = "https://query1.finance.yahoo.com/v8/finance/chart/";
    private static final String USER_AGENT = "Mozilla/5.0";
    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(5);
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(8);

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public YahooFinanceClientImpl(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(CONNECT_TIMEOUT)
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    @Override
    public AssetQuote getQuote(String symbol) {
        String encodedSymbol = URLEncoder.encode(symbol, StandardCharsets.UTF_8);
        String url = BASE_URL + encodedSymbol + "?range=1d&interval=1d";

        HttpRequest request = buildRequest(url);
        HttpResponse<String> response = executeWithRetry(request);

        try {
            JsonNode root = objectMapper.readTree(response.body());
            JsonNode resultNode = getFirstResult(root, symbol);
            JsonNode meta = resultNode.path("meta");

            if (meta.isMissingNode()) {
                throw new MarketDataException("Missing 'meta' block in Yahoo Finance response for symbol: " + symbol);
            }

            double regularMarketPrice = meta.path("regularMarketPrice").asDouble(0.0);
            double chartPreviousClose = meta.path("chartPreviousClose").asDouble(0.0);
            if (chartPreviousClose == 0.0) {
                chartPreviousClose = meta.path("previousClose").asDouble(0.0);
            }

            String currency = meta.path("currency").asText("");
            long regularMarketTime = meta.path("regularMarketTime").asLong(0L);
            Instant timestamp = regularMarketTime > 0 ? Instant.ofEpochSecond(regularMarketTime) : Instant.now();
            String marketState = meta.path("marketState").asText("CLOSED");

            BigDecimal price = BigDecimal.valueOf(regularMarketPrice).setScale(4, RoundingMode.HALF_UP);
            BigDecimal prevClose = BigDecimal.valueOf(chartPreviousClose).setScale(4, RoundingMode.HALF_UP);

            BigDecimal changePercent = BigDecimal.ZERO;
            if (chartPreviousClose != 0.0) {
                changePercent = BigDecimal.valueOf(((regularMarketPrice - chartPreviousClose) / chartPreviousClose) * 100.0)
                        .setScale(2, RoundingMode.HALF_UP);
            }

            return AssetQuote.builder()
                    .symbol(symbol)
                    .price(price)
                    .previousClose(prevClose)
                    .changePercent(changePercent)
                    .currency(currency)
                    .timestamp(timestamp)
                    .marketState(marketState)
                    .stale(false)
                    .build();

        } catch (IOException e) {
            throw new MarketDataException("Failed to parse Yahoo Finance response for symbol: " + symbol, e);
        }
    }

    @Override
    public List<PricePoint> getHistory(String symbol, String range, String interval) {
        String encodedSymbol = URLEncoder.encode(symbol, StandardCharsets.UTF_8);
        String encodedRange = URLEncoder.encode(range, StandardCharsets.UTF_8);
        String encodedInterval = URLEncoder.encode(interval, StandardCharsets.UTF_8);
        String url = BASE_URL + encodedSymbol + "?range=" + encodedRange + "&interval=" + encodedInterval;

        HttpRequest request = buildRequest(url);
        HttpResponse<String> response = executeWithRetry(request);

        try {
            JsonNode root = objectMapper.readTree(response.body());
            JsonNode resultNode = getFirstResult(root, symbol);

            JsonNode timestampArr = resultNode.path("timestamp");
            JsonNode quoteArray = resultNode.path("indicators").path("quote");

            if (timestampArr.isMissingNode() || !timestampArr.isArray() || quoteArray.isMissingNode() || !quoteArray.isArray() || quoteArray.isEmpty()) {
                return Collections.emptyList();
            }

            JsonNode quoteData = quoteArray.get(0);
            JsonNode closeArr = quoteData.path("close");
            JsonNode openArr = quoteData.path("open");
            JsonNode highArr = quoteData.path("high");
            JsonNode lowArr = quoteData.path("low");
            JsonNode volumeArr = quoteData.path("volume");

            List<PricePoint> pricePoints = new ArrayList<>();
            int total = timestampArr.size();

            for (int i = 0; i < total; i++) {
                JsonNode closeNode = closeArr.path(i);
                if (closeNode.isMissingNode() || closeNode.isNull()) {
                    continue;
                }

                double close = closeNode.asDouble();
                long epochSec = timestampArr.path(i).asLong();
                Instant instant = Instant.ofEpochSecond(epochSec);

                Double open = (openArr.has(i) && !openArr.get(i).isNull()) ? openArr.get(i).asDouble() : null;
                Double high = (highArr.has(i) && !highArr.get(i).isNull()) ? highArr.get(i).asDouble() : null;
                Double low = (lowArr.has(i) && !lowArr.get(i).isNull()) ? lowArr.get(i).asDouble() : null;
                Long volume = (volumeArr.has(i) && !volumeArr.get(i).isNull()) ? volumeArr.get(i).asLong() : null;

                pricePoints.add(PricePoint.builder()
                        .timestamp(instant)
                        .close(close)
                        .open(open)
                        .high(high)
                        .low(low)
                        .volume(volume)
                        .build());
            }

            return pricePoints;

        } catch (IOException e) {
            throw new MarketDataException("Failed to parse historical data for symbol: " + symbol, e);
        }
    }

    private HttpRequest buildRequest(String url) {
        return HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("User-Agent", USER_AGENT)
                .timeout(REQUEST_TIMEOUT)
                .GET()
                .build();
    }

    private HttpResponse<String> executeWithRetry(HttpRequest request) {
        HttpResponse<String> response = null;
        Exception lastException = null;

        for (int attempt = 1; attempt <= 2; attempt++) {
            try {
                response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                int statusCode = response.statusCode();

                if (statusCode == 200) {
                    return response;
                }

                if (statusCode != 429 && statusCode < 500) {
                    throw new MarketDataException("Yahoo Finance HTTP " + statusCode + " error for URI: " + request.uri());
                }

                if (attempt == 1) {
                    Thread.sleep(1000);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new MarketDataException("Yahoo Finance request interrupted for URI: " + request.uri(), e);
            } catch (IOException e) {
                lastException = e;
                if (attempt == 1) {
                    try {
                        Thread.sleep(1000);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        throw new MarketDataException("Yahoo Finance retry sleep interrupted", ie);
                    }
                }
            }
        }

        if (response != null) {
            throw new MarketDataException("Yahoo Finance HTTP " + response.statusCode() + " after retry for URI: " + request.uri());
        }

        throw new MarketDataException("Yahoo Finance connection failed after retry for URI: " + request.uri(), lastException);
    }

    private JsonNode getFirstResult(JsonNode root, String symbol) {
        JsonNode chart = root.path("chart");
        JsonNode error = chart.path("error");

        if (!error.isNull() && !error.isMissingNode()) {
            String description = error.path("description").asText("Unknown Yahoo Finance API error");
            throw new MarketDataException("Yahoo Finance API returned error for " + symbol + ": " + description);
        }

        JsonNode resultArray = chart.path("result");
        if (resultArray.isMissingNode() || !resultArray.isArray() || resultArray.isEmpty()) {
            throw new MarketDataException("No data returned by Yahoo Finance for symbol: " + symbol);
        }

        return resultArray.get(0);
    }
}
