package com.marketpulse.exception;

import com.marketpulse.dto.ErrorResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.time.Instant;

@Slf4j
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MarketDataException.class)
    public ResponseEntity<ErrorResponse> handleMarketDataException(MarketDataException ex) {
        log.warn("Market data exception: {}", ex.getMessage());
        ErrorResponse response = new ErrorResponse();
        response.setError("Market Data Unavailable");
        response.setMessage(ex.getMessage());
        response.setTimestamp(Instant.now());

        return new ResponseEntity<>(response, HttpStatus.BAD_GATEWAY);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex) {
        log.error("Unhandled exception: ", ex);
        ErrorResponse response = new ErrorResponse();
        response.setError("Internal Server Error");
        response.setMessage(ex.getMessage());
        response.setTimestamp(Instant.now());

        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
