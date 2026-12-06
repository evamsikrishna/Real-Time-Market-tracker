package com.marketpulse.dto;

import lombok.Data;
import java.time.Instant;

@Data
public class ErrorResponse {
    private String error;
    private String message;
    private Instant timestamp;
}
