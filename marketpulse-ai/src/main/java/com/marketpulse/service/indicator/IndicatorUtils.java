package com.marketpulse.service.indicator;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public final class IndicatorUtils {

    private IndicatorUtils() {
    }

    public static Optional<Double> sma(List<Double> closes, int period) {
        if (closes == null || period <= 0 || closes.size() < period) {
            return Optional.empty();
        }

        double sum = 0.0;
        int startIndex = closes.size() - period;
        for (int i = startIndex; i < closes.size(); i++) {
            Double val = closes.get(i);
            if (val == null || Double.isNaN(val) || Double.isInfinite(val)) {
                return Optional.empty();
            }
            sum += val;
        }

        return Optional.of(sum / period);
    }

    public static Optional<Double> rsi(List<Double> closes, int period) {
        if (closes == null || period <= 0 || closes.size() <= period) {
            return Optional.empty();
        }

        double gainSum = 0.0;
        double lossSum = 0.0;

        for (int i = 1; i <= period; i++) {
            Double prev = closes.get(i - 1);
            Double curr = closes.get(i);
            if (prev == null || curr == null || Double.isNaN(prev) || Double.isNaN(curr)) {
                return Optional.empty();
            }

            double change = curr - prev;
            if (change > 0) {
                gainSum += change;
            } else {
                lossSum += Math.abs(change);
            }
        }

        double avgGain = gainSum / period;
        double avgLoss = lossSum / period;

        for (int i = period + 1; i < closes.size(); i++) {
            Double prev = closes.get(i - 1);
            Double curr = closes.get(i);
            if (prev == null || curr == null || Double.isNaN(prev) || Double.isNaN(curr)) {
                return Optional.empty();
            }

            double change = curr - prev;
            double gain = change > 0 ? change : 0.0;
            double loss = change < 0 ? Math.abs(change) : 0.0;

            avgGain = (avgGain * (period - 1) + gain) / period;
            avgLoss = (avgLoss * (period - 1) + loss) / period;
        }

        if (avgLoss == 0.0) {
            return Optional.of(avgGain == 0.0 ? 50.0 : 100.0);
        }
        if (avgGain == 0.0) {
            return Optional.of(0.0);
        }

        double rs = avgGain / avgLoss;
        double rsi = 100.0 - (100.0 / (1.0 + rs));

        return Optional.of(Math.max(0.0, Math.min(100.0, rsi)));
    }

    public static Optional<Double> roc(List<Double> closes, int periods) {
        if (closes == null || periods <= 0 || closes.size() <= periods) {
            return Optional.empty();
        }

        Double current = closes.get(closes.size() - 1);
        Double past = closes.get(closes.size() - 1 - periods);

        if (current == null || past == null || past == 0.0 || Double.isNaN(current) || Double.isNaN(past)) {
            return Optional.empty();
        }

        double roc = ((current - past) / past) * 100.0;
        return Optional.of(roc);
    }

    public static Optional<Double> stdDevOfReturns(List<Double> closes, int window) {
        if (closes == null || window <= 1 || closes.size() < window + 1) {
            return Optional.empty();
        }

        List<Double> returns = new ArrayList<>();
        int startIndex = closes.size() - window;

        for (int i = startIndex; i < closes.size(); i++) {
            Double prev = closes.get(i - 1);
            Double curr = closes.get(i);
            if (prev == null || curr == null || prev == 0.0 || Double.isNaN(prev) || Double.isNaN(curr)) {
                return Optional.empty();
            }
            double r = ((curr - prev) / prev) * 100.0;
            returns.add(r);
        }

        int count = returns.size();
        if (count <= 1) {
            return Optional.empty();
        }

        double sum = 0.0;
        for (double r : returns) {
            sum += r;
        }
        double mean = sum / count;

        double sumSquaredDiffs = 0.0;
        for (double r : returns) {
            double diff = r - mean;
            sumSquaredDiffs += diff * diff;
        }

        double variance = sumSquaredDiffs / (count - 1);
        return Optional.of(Math.sqrt(variance));
    }
}
