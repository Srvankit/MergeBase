package com.mergebase.notifications.infrastructure;

import com.mergebase.notifications.application.Notifications;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
@ConditionalOnProperty(name="mergebase.notifications.scheduled",havingValue="true")
final class NotificationSchedule {
    private final Notifications notifications;
    NotificationSchedule(Notifications notifications) { this.notifications=notifications; }

    @Scheduled(fixedDelay=60000)
    void tick() { notifications.project(); }
}
