package com.marketpulse.controller;

import com.marketpulse.model.TrendAnalysis;
import com.marketpulse.service.TrendService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/trends")
public class TrendController {

    private final TrendService trendService;

    public TrendController(TrendService trendService) {
        this.trendService = trendService;
    }

    @GetMapping
    public ResponseEntity<List<TrendAnalysis>> getAllTrends() {
        return ResponseEntity.ok(trendService.analyzeAll());
    }

    @GetMapping("/{symbol}")
    public ResponseEntity<TrendAnalysis> getTrendBySymbol(@PathVariable String symbol) {
        return ResponseEntity.ok(trendService.analyze(symbol));
    }
}
