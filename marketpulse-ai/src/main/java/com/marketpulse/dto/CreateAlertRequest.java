package com.marketpulse.dto;

import com.marketpulse.model.enums.AlertCondition;
import com.marketpulse.model.enums.PriceUnit;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAlertRequest {

    @NotBlank(message = "Symbol or alias is required")
    private String symbol;

    @NotNull(message = "Condition is required")
    private AlertCondition condition;

    @NotNull(message = "Target price is required")
    @DecimalMin(value = "0.0001", inclusive = true, message = "Target price must be greater than 0")
    private BigDecimal targetPrice;

    private PriceUnit unit;
}
