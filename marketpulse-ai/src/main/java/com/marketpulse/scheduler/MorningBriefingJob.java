package com.marketpulse.scheduler;

import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.service.BriefingService;
import com.marketpulse.service.SseService;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class MorningBriefingJob {

    private static final Logger log = LoggerFactory.getLogger(MorningBriefingJob.class);

    private final BriefingService briefingService;
    private final SseService sseService;

    public MorningBriefingJob(BriefingService briefingService, SseService sseService) {
        this.briefingService = briefingService;
        this.sseService = sseService;
    }

    @PostConstruct
    public void initTodayBriefing() {
        try {
            log.info("Checking/generating morning briefing on startup...");
            BriefingResponse today = briefingService.getToday();
            log.info("Startup briefing ready: '{}' [Sentiment: {}]", today.getHeadline(), today.getSentiment());
        } catch (Exception ex) {
            log.warn("Could not generate startup briefing: {}", ex.getMessage());
        }
    }

    @Scheduled(cron = "${app.briefing.cron:0 0 8 * * *}", zone = "${app.briefing.zone:Asia/Kolkata}")
    public void generateScheduledMorningBriefing() {
        try {
            log.info("Running scheduled morning briefing generation...");
            BriefingResponse briefing = briefingService.generateAndSave();
            sseService.broadcastBriefing(briefing);
            log.info("Scheduled morning briefing generated and broadcasted: '{}'", briefing.getHeadline());
        } catch (Exception ex) {
            log.error("Scheduled morning briefing generation failed: {}", ex.getMessage());
        }
    }
}
