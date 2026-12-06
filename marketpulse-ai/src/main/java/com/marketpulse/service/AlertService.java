package com.marketpulse.service;

import com.marketpulse.config.AssetProperties;
import com.marketpulse.dto.AlertResponse;
import com.marketpulse.dto.CreateAlertRequest;
import com.marketpulse.entity.AlertEntity;
import com.marketpulse.event.AlertTriggeredEvent;
import com.marketpulse.exception.MarketDataException;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.Recommendation;
import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.AlertStatus;
import com.marketpulse.model.enums.PriceUnit;
import com.marketpulse.repository.AlertRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class AlertService {

    private static final Logger log = LoggerFactory.getLogger(AlertService.class);

    private final AlertRepository alertRepository;
    private final PriceService priceService;
    private final TrendService trendService;
    private final RecommendationEngine recommendationEngine;
    private final AssetProperties assetProperties;
    private final ApplicationEventPublisher eventPublisher;

    public AlertService(AlertRepository alertRepository,
                        PriceService priceService,
                        TrendService trendService,
                        RecommendationEngine recommendationEngine,
                        AssetProperties assetProperties,
                        ApplicationEventPublisher eventPublisher) {
        this.alertRepository = alertRepository;
        this.priceService = priceService;
        this.trendService = trendService;
        this.recommendationEngine = recommendationEngine;
        this.assetProperties = assetProperties;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public AlertResponse createAlert(CreateAlertRequest request) {
        String canonicalSymbol = resolveSymbol(request.getSymbol());
        PriceUnit unit = resolveUnit(canonicalSymbol, request.getUnit());

        AlertEntity entity = AlertEntity.builder()
                .symbol(canonicalSymbol)
                .condition(request.getCondition())
                .targetPrice(request.getTargetPrice().setScale(4, RoundingMode.HALF_UP))
                .unit(unit)
                .status(AlertStatus.ACTIVE)
                .createdAt(Instant.now())
                .build();

        AlertEntity saved = alertRepository.save(entity);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AlertResponse> listAlerts(AlertStatus status) {
        List<AlertEntity> entities = (status != null)
                ? alertRepository.findByStatus(status)
                : alertRepository.findAll();

        return entities.stream().map(this::mapToResponse).toList();
    }

    @Transactional
    public AlertResponse cancelAlert(Long id) {
        AlertEntity alert = alertRepository.findById(id)
                .orElseThrow(() -> new MarketDataException("Alert not found with id: " + id));

        if (alert.getStatus() == AlertStatus.ACTIVE) {
            alert.setStatus(AlertStatus.CANCELLED);
            alertRepository.save(alert);
        }

        return mapToResponse(alert);
    }

    @Transactional
    public List<AlertResponse> checkAlerts() {
        List<AlertEntity> activeAlerts = alertRepository.findByStatus(AlertStatus.ACTIVE);
        List<AlertResponse> triggeredList = new ArrayList<>();

        for (AlertEntity alert : activeAlerts) {
            if (alert.getStatus() != AlertStatus.ACTIVE) {
                continue;
            }

            try {
                BigDecimal currentPrice = getCurrentPriceInUnit(alert.getSymbol(), alert.getUnit());
                if (currentPrice == null) {
                    continue;
                }

                boolean triggered = false;
                if (alert.getCondition() == AlertCondition.ABOVE && currentPrice.compareTo(alert.getTargetPrice()) >= 0) {
                    triggered = true;
                } else if (alert.getCondition() == AlertCondition.BELOW && currentPrice.compareTo(alert.getTargetPrice()) <= 0) {
                    triggered = true;
                }

                if (triggered) {
                    triggerAndSave(alert, currentPrice);
                    triggeredList.add(mapToResponse(alert));
                }
            } catch (Exception ex) {
                log.error("Error evaluating alert id {}: {}", alert.getId(), ex.getMessage());
            }
        }

        return triggeredList;
    }

    @Transactional
    public AlertResponse simulateTrigger(Long id) {
        AlertEntity alert = alertRepository.findById(id)
                .orElseThrow(() -> new MarketDataException("Alert not found with id: " + id));

        BigDecimal mockTriggerPrice = alert.getTargetPrice();
        triggerAndSave(alert, mockTriggerPrice);
        return mapToResponse(alert);
    }

    private void triggerAndSave(AlertEntity alert, BigDecimal price) {
        alert.setStatus(AlertStatus.TRIGGERED);
        alert.setTriggeredAt(Instant.now());
        alert.setTriggeredPrice(price);

        try {
            AssetQuote quote = priceService.getQuote(alert.getSymbol());
            TrendAnalysis trend = trendService.analyze(alert.getSymbol());
            Recommendation rec = recommendationEngine.recommend(alert, quote, trend);

            alert.setRecommendationAction(rec.getAction());
            alert.setConfidence(rec.getConfidence());
            alert.setRecommendationText(String.join(" ", rec.getReasons()));
        } catch (Exception ex) {
            log.warn("Could not calculate recommendation for triggered alert {}: {}", alert.getId(), ex.getMessage());
        }

        AlertEntity saved = alertRepository.save(alert);
        eventPublisher.publishEvent(new AlertTriggeredEvent(this, saved));
        log.info("Alert triggered for symbol {} at price {}", alert.getSymbol(), price);
    }

    public BigDecimal getCurrentPriceInUnit(String symbol, PriceUnit unit) {
        AssetQuote quote = priceService.getQuote(symbol);
        if (quote == null) {
            return null;
        }

        if (unit == PriceUnit.INR_10G || unit == PriceUnit.INR_KG) {
            if (quote.getInrPrice() != null) {
                return quote.getInrPrice();
            }
            List<AssetQuote> all = priceService.getAllQuotes();
            return all.stream()
                    .filter(q -> q.getSymbol().equalsIgnoreCase(symbol))
                    .map(AssetQuote::getInrPrice)
                    .findFirst()
                    .orElse(quote.getPrice());
        }

        return quote.getPrice();
    }

    private AlertResponse mapToResponse(AlertEntity entity) {
        BigDecimal currentPrice = null;
        BigDecimal distancePercent = null;
        boolean closeToTrigger = false;

        try {
            currentPrice = getCurrentPriceInUnit(entity.getSymbol(), entity.getUnit());
            if (currentPrice != null && entity.getTargetPrice() != null && entity.getTargetPrice().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal diff = currentPrice.subtract(entity.getTargetPrice()).abs();
                distancePercent = diff.divide(entity.getTargetPrice(), 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .setScale(2, RoundingMode.HALF_UP);

                closeToTrigger = distancePercent.compareTo(BigDecimal.valueOf(1.0)) <= 0;
            }
        } catch (Exception e) {
        }

        return AlertResponse.builder()
                .id(entity.getId())
                .symbol(entity.getSymbol())
                .condition(entity.getCondition())
                .targetPrice(entity.getTargetPrice())
                .unit(entity.getUnit())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .triggeredAt(entity.getTriggeredAt())
                .triggeredPrice(entity.getTriggeredPrice())
                .recommendationAction(entity.getRecommendationAction())
                .recommendationText(entity.getRecommendationText())
                .confidence(entity.getConfidence())
                .currentPrice(currentPrice)
                .distancePercent(distancePercent)
                .closeToTrigger(closeToTrigger)
                .build();
    }

    private String resolveSymbol(String input) {
        if (input == null) return null;
        String trimmed = input.trim();
        if (trimmed.equalsIgnoreCase("gold")) {
            return assetProperties.getGold() != null ? assetProperties.getGold() : "GC=F";
        }
        if (trimmed.equalsIgnoreCase("silver")) {
            return assetProperties.getSilver() != null ? assetProperties.getSilver() : "SI=F";
        }
        return trimmed;
    }

    private PriceUnit resolveUnit(String symbol, PriceUnit requestedUnit) {
        if (requestedUnit != null) {
            return requestedUnit;
        }
        if (symbol.equalsIgnoreCase(assetProperties.getGold()) || symbol.equalsIgnoreCase("GC=F")) {
            return PriceUnit.INR_10G;
        }
        if (symbol.equalsIgnoreCase(assetProperties.getSilver()) || symbol.equalsIgnoreCase("SI=F")) {
            return PriceUnit.INR_KG;
        }
        return PriceUnit.INR_SHARE;
    }
}
