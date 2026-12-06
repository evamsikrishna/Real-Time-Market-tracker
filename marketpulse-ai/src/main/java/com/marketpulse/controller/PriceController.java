package com.marketpulse.controller;

import com.marketpulse.dto.PricesResponse;
import com.marketpulse.dto.MetalsInrResponse;
import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.PricePoint;
import com.marketpulse.service.PriceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/prices")
public class PriceController {

    private final PriceService priceService;

    public PriceController(PriceService priceService) {
        this.priceService = priceService;
    }

    @GetMapping
    public ResponseEntity<PricesResponse> getAllPrices() {
        return ResponseEntity.ok(PricesResponse.builder()
                .quotes(priceService.getAllQuotes())
                .metalsInr(priceService.getMetalsInr())
                .build());
    }

    @GetMapping("/metals-inr")
    public ResponseEntity<MetalsInrResponse> getMetalsInr() {
        return ResponseEntity.ok(priceService.getMetalsInr());
    }

    @GetMapping("/{symbol}")
    public ResponseEntity<AssetQuote> getPriceBySymbol(@PathVariable String symbol) {
        return ResponseEntity.ok(priceService.getQuote(symbol));
    }

    @GetMapping("/{symbol}/history")
    public ResponseEntity<List<PricePoint>> getPriceHistory(
            @PathVariable String symbol,
            @RequestParam(defaultValue = "5d") String range,
            @RequestParam(defaultValue = "15m") String interval) {
        return ResponseEntity.ok(priceService.getHistory(symbol, range, interval));
    }
}
