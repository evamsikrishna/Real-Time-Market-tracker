package com.marketpulse.entity;

import com.marketpulse.model.enums.ActionType;
import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.AlertStatus;
import com.marketpulse.model.enums.PriceUnit;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "alerts")
public class AlertEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String symbol;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_condition", nullable = false)
    private AlertCondition condition;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal targetPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PriceUnit unit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AlertStatus status;

    @Column(nullable = false)
    private Instant createdAt;

    private Instant triggeredAt;

    @Column(precision = 19, scale = 4)
    private BigDecimal triggeredPrice;

    @Enumerated(EnumType.STRING)
    private ActionType recommendationAction;

    @Column(length = 2000)
    private String recommendationText;

    private Integer confidence;
}
