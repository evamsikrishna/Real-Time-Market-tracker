package com.marketpulse.event;

import com.marketpulse.entity.AlertEntity;
import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class AlertTriggeredEvent extends ApplicationEvent {

    private final AlertEntity alert;

    public AlertTriggeredEvent(Object source, AlertEntity alert) {
        super(source);
        this.alert = alert;
    }
}
