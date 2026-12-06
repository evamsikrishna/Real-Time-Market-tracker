package com.marketpulse.model;

import com.marketpulse.model.enums.ActionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Recommendation {
    private ActionType action;
    private Integer confidence; // 0..100
    private List<String> reasons;
    private String disclaimer;
}
