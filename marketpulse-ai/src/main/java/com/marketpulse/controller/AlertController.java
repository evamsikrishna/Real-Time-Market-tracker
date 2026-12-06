package com.marketpulse.controller;

import com.marketpulse.dto.AlertResponse;
import com.marketpulse.dto.CreateAlertRequest;
import com.marketpulse.model.enums.AlertStatus;
import com.marketpulse.service.AlertService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;

    @Value("${app.dev-mode:false}")
    private boolean devMode;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @PostMapping
    public ResponseEntity<AlertResponse> createAlert(@Valid @RequestBody CreateAlertRequest request) {
        AlertResponse response = alertService.createAlert(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<AlertResponse>> getAlerts(@RequestParam(required = false) AlertStatus status) {
        return ResponseEntity.ok(alertService.listAlerts(status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<AlertResponse> cancelAlert(@PathVariable Long id) {
        return ResponseEntity.ok(alertService.cancelAlert(id));
    }

    @PostMapping("/{id}/simulate-trigger")
    public ResponseEntity<AlertResponse> simulateTrigger(@PathVariable Long id) {
        if (!devMode) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Simulation endpoint is only available when app.dev-mode is true");
        }
        return ResponseEntity.ok(alertService.simulateTrigger(id));
    }
}
