package com.marketpulse.dto;

import com.marketpulse.model.enums.ActionType;
import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.AlertStatus;
import com.marketpulse.model.enums.PriceUnit;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertResponse {
    private Long id;
    private String symbol;
    private AlertCondition condition;
    private BigDecimal targetPrice;
    private PriceUnit unit;
    private AlertStatus status;
    private Instant createdAt;
    private Instant triggeredAt;
    private BigDecimal triggeredPrice;
    private ActionType recommendationAction;
    private String recommendationText;
    private Integer confidence;

    private BigDecimal currentPrice;
    private BigDecimal distancePercent;
    private boolean closeToTrigger;
}
