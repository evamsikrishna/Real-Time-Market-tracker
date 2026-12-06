package com.marketpulse.scheduler;

import com.marketpulse.dto.AlertResponse;
import com.marketpulse.service.AlertService;
import com.marketpulse.service.PriceService;
import com.marketpulse.service.SseService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PriceTrackerJob {

    private static final Logger log = LoggerFactory.getLogger(PriceTrackerJob.class);

    private final PriceService priceService;
    private final AlertService alertService;
    private final SseService sseService;

    public PriceTrackerJob(PriceService priceService,
                           AlertService alertService,
                           SseService sseService) {
        this.priceService = priceService;
        this.alertService = alertService;
        this.sseService = sseService;
    }

    @Scheduled(fixedRateString = "${app.tracker.polling-interval:30000}")
    public void trackPrices() {
        try {
            priceService.getAllQuotes();
            List<AlertResponse> triggered = alertService.checkAlerts();
            sseService.broadcastPrices();
            log.info("Price tracker cycle completed successfully. Triggered alerts this cycle: {}", triggered.size());
        } catch (Exception ex) {
            log.error("Error during price tracking cycle: {}", ex.getMessage());
        }
    }
}
