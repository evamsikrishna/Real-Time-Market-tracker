package com.marketpulse.controller;

import com.marketpulse.dto.BriefingResponse;
import com.marketpulse.service.BriefingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/briefing")
public class BriefingController {

    private final BriefingService briefingService;

    public BriefingController(BriefingService briefingService) {
        this.briefingService = briefingService;
    }

    @GetMapping("/today")
    public ResponseEntity<BriefingResponse> getTodayBriefing() {
        return ResponseEntity.ok(briefingService.getToday());
    }

    @PostMapping("/generate")
    public ResponseEntity<BriefingResponse> forceRegenerate() {
        return ResponseEntity.ok(briefingService.generateAndSave());
    }

    @GetMapping("/history")
    public ResponseEntity<List<BriefingResponse>> getBriefingHistory(@RequestParam(defaultValue = "7") int limit) {
        return ResponseEntity.ok(briefingService.getHistory(limit));
    }
}
