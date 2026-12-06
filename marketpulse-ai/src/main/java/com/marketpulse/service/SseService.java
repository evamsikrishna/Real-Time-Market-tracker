package com.marketpulse.service;

import com.marketpulse.dto.AlertResponse;
import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.dto.PriceStreamPayload;
import com.marketpulse.event.AlertTriggeredEvent;
import com.marketpulse.service.market.MarketHoursHelper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class SseService {

    private static final Logger log = LoggerFactory.getLogger(SseService.class);

    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();
    private final PriceService priceService;
    private final TrendService trendService;
    private final AlertService alertService;

    public SseService(PriceService priceService,
                      TrendService trendService,
                      AlertService alertService) {
        this.priceService = priceService;
        this.trendService = trendService;
        this.alertService = alertService;
    }

    public SseEmitter createEmitter() {
        SseEmitter emitter = new SseEmitter(0L);

        emitter.onCompletion(() -> {
            emitters.remove(emitter);
            log.debug("SSE emitter completed. Active emitters: {}", emitters.size());
        });

        emitter.onTimeout(() -> {
            emitters.remove(emitter);
            log.debug("SSE emitter timed out. Active emitters: {}", emitters.size());
        });

        emitter.onError(ex -> {
            emitters.remove(emitter);
            log.debug("SSE emitter error. Active emitters: {}", emitters.size());
        });

        emitters.add(emitter);
        log.info("New SSE client connected. Total active clients: {}", emitters.size());

        try {
            PriceStreamPayload snapshot = buildPricesPayload();
            emitter.send(SseEmitter.event().name("prices").data(snapshot));
        } catch (Exception ex) {
            log.warn("Failed to send initial snapshot to new emitter: {}", ex.getMessage());
            emitters.remove(emitter);
        }

        return emitter;
    }

    public void broadcastPrices() {
        if (emitters.isEmpty()) {
            return;
        }

        PriceStreamPayload payload = buildPricesPayload();
        broadcastEvent("prices", payload);
    }

    public void broadcastBriefing(BriefingResponse briefing) {
        broadcastEvent("briefing", briefing);
    }

    @EventListener
    public void onAlertTriggered(AlertTriggeredEvent event) {
        if (event == null || event.getAlert() == null) {
            return;
        }
        log.info("Broadcasting alert-triggered event for symbol: {}", event.getAlert().getSymbol());
        List<AlertResponse> triggeredList = alertService.listAlerts(null).stream()
                .filter(a -> a.getId().equals(event.getAlert().getId()))
                .toList();

        AlertResponse resp = triggeredList.isEmpty() ? null : triggeredList.get(0);
        if (resp != null) {
            broadcastEvent("alert-triggered", resp);
        }
    }

    @Scheduled(fixedRate = 15000)
    public void sendHeartbeat() {
        if (emitters.isEmpty()) {
            return;
        }
        broadcastEvent("heartbeat", System.currentTimeMillis());
    }

    private void broadcastEvent(String eventName, Object data) {
        List<SseEmitter> deadEmitters = new CopyOnWriteArrayList<>();

        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name(eventName).data(data));
            } catch (IOException | IllegalStateException ex) {
                deadEmitters.add(emitter);
            }
        }

        if (!deadEmitters.isEmpty()) {
            emitters.removeAll(deadEmitters);
            log.debug("Cleaned up {} dead SSE emitters. Remaining: {}", deadEmitters.size(), emitters.size());
        }
    }

    public PriceStreamPayload buildPricesPayload() {
        return PriceStreamPayload.builder()
                .quotes(priceService.getAllQuotes())
                .metalsInr(priceService.getMetalsInr())
                .trends(trendService.analyzeAll())
                .marketState(MarketHoursHelper.getOverallMarketState())
                .timestamp(Instant.now())
                .build();
    }
}
