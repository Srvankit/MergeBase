package com.mergebase.reputation.infrastructure;

import com.mergebase.reputation.application.Profiles;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
@ConditionalOnProperty(name="mergebase.reputation.scheduled",havingValue="true")
final class ReputationSchedule {
    private final Profiles reputation;
    ReputationSchedule(Profiles reputation) { this.reputation=reputation; }

    @Scheduled(fixedDelay=60000)
    void tick() {
        boolean success=false;
        try {
            reputation.project();
            success=true;
        } finally {
            org.slf4j.LoggerFactory.getLogger(getClass()).info("event=worker name=reputation success={}",success);
        }
    }
}
