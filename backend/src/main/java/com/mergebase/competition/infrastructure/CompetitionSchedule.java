package com.mergebase.competition.infrastructure;

import com.mergebase.competition.application.Competition;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
@ConditionalOnProperty(name="mergebase.competition.scheduled",havingValue="true")
final class CompetitionSchedule {
    private final Competition competition;
    CompetitionSchedule(Competition competition) { this.competition=competition; }

    @Scheduled(fixedDelay=60000)
    void tick() {
        boolean success=false;
        try {
            competition.sweep();
            success=true;
        } finally {
            org.slf4j.LoggerFactory.getLogger(getClass()).info("event=worker name=competition success={}",success);
        }
    }
}
