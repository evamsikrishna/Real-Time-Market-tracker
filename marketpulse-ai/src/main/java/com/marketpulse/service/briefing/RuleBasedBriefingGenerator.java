package com.marketpulse.service.briefing;

import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.dto.BriefingSection;
import com.marketpulse.dto.MarketSnapshot;
import com.marketpulse.dto.TrendingStock;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class RuleBasedBriefingGenerator {

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    public BriefingResponse generate(MarketSnapshot snapshot) {
        ZonedDateTime nowIst = ZonedDateTime.now(IST_ZONE);
        String greeting = resolveGreeting(nowIst.getHour());

        String headline = String.format("%s Market Pulse: Indian Markets Trade with %s Bias (%+d)",
                greeting, snapshot.getOverallSentiment(), snapshot.getSentimentScore());

        List<BriefingSection> sections = new ArrayList<>();

        String sentimentDesc = switch (snapshot.getOverallSentiment()) {
            case "BULLISH" -> "Market sentiment is positive today, led by strong momentum in leading index heavyweights.";
            case "BEARISH" -> "Markets are facing selling pressure with downward momentum observed across key stocks.";
            default -> "Markets are largely consolidation-bound with balanced buying and selling across sectors.";
        };

        String niftyInfo = (snapshot.getNifty50() != null)
                ? String.format("Nifty 50 is %s (%s%%) at ₹%,.2f.",
                    snapshot.getNifty50().getTrend().name().toLowerCase(),
                    snapshot.getNifty50().getChangePercent() != null ? (snapshot.getNifty50().getChangePercent().doubleValue() >= 0 ? "+" : "") + snapshot.getNifty50().getChangePercent().toPlainString() : "0.0",
                    snapshot.getNifty50().getPrice() != null ? snapshot.getNifty50().getPrice().doubleValue() : 0.0)
                : "";

        sections.add(BriefingSection.builder()
                .title("Market Overview & Sentiment")
                .text(sentimentDesc + " " + niftyInfo)
                .build());

        StringBuilder metalsBuilder = new StringBuilder();
        if (snapshot.getGold() != null && snapshot.getGold().getInrPrice() != null) {
            String goldChange = snapshot.getGold().getChangePercent() != null ? (snapshot.getGold().getChangePercent().doubleValue() >= 0 ? "+" : "") + snapshot.getGold().getChangePercent().toPlainString() : "0.0";
            metalsBuilder.append(String.format("Gold (24K international spot) is trading near ₹%,.2f per 10g (%s%%, %s trend). ",
                    snapshot.getGold().getInrPrice().doubleValue(),
                    goldChange,
                    snapshot.getGold().getTrend().name().toLowerCase()));
        }
        if (snapshot.getSilver() != null && snapshot.getSilver().getInrPrice() != null) {
            String silverChange = snapshot.getSilver().getChangePercent() != null ? (snapshot.getSilver().getChangePercent().doubleValue() >= 0 ? "+" : "") + snapshot.getSilver().getChangePercent().toPlainString() : "0.0";
            metalsBuilder.append(String.format("Silver is priced at ₹%,.2f per 1kg (%s%%, %s trend).",
                    snapshot.getSilver().getInrPrice().doubleValue(),
                    silverChange,
                    snapshot.getSilver().getTrend().name().toLowerCase()));
        }
        sections.add(BriefingSection.builder()
                .title("Precious Metals in INR")
                .text(metalsBuilder.toString().trim())
                .build());

        StringBuilder stocksBuilder = new StringBuilder();
        if (snapshot.getTopTrendingStocks() != null && !snapshot.getTopTrendingStocks().isEmpty()) {
            stocksBuilder.append("Active movers on the radar: ");
            List<String> stockSnippets = new ArrayList<>();
            for (TrendingStock stock : snapshot.getTopTrendingStocks()) {
                String chg = stock.getChangePercent() != null ? (stock.getChangePercent().doubleValue() >= 0 ? "+" : "") + stock.getChangePercent().toPlainString() : "0.0";
                stockSnippets.add(String.format("%s at ₹%,.2f (%s%%, %s)",
                        stock.getDisplayName(),
                        stock.getPrice() != null ? stock.getPrice().doubleValue() : 0.0,
                        chg,
                        stock.getTrend().name().toLowerCase()));
            }
            stocksBuilder.append(String.join(", ", stockSnippets)).append(".");
        } else {
            stocksBuilder.append("Key blue-chip stocks are holding steady within recent price ranges.");
        }
        sections.add(BriefingSection.builder()
                .title("Top Stocks in Focus")
                .text(stocksBuilder.toString())
                .build());

        String watchLine = switch (snapshot.getOverallSentiment()) {
            case "BULLISH" -> "Watch if momentum can sustain past key resistance bands without sudden profit-taking.";
            case "BEARISH" -> "Look for potential stabilization around support levels before considering new long positions.";
            default -> "Watch for range breakouts and keep an eye on precious metals as portfolio stabilizers.";
        };
        sections.add(BriefingSection.builder()
                .title("What to Watch Today")
                .text(watchLine)
                .build());

        return BriefingResponse.builder()
                .date(nowIst.toLocalDate())
                .headline(headline)
                .sections(sections)
                .sentiment(snapshot.getOverallSentiment())
                .sentimentScore(snapshot.getSentimentScore())
                .source("RULES")
                .generatedAt(Instant.now())
                .build();
    }

    private String resolveGreeting(int hour) {
        if (hour < 12) {
            return "Good Morning!";
        } else if (hour < 17) {
            return "Good Afternoon!";
        } else {
            return "Good Evening!";
        }
    }
}
