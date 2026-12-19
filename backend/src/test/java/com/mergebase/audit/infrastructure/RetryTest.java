package com.mergebase.audit.infrastructure;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class RetryTest {
    @Test void jitterStaysInWindowAndCapsBeforeOverflow() {
        for (int attempt=1;attempt<=20;attempt++) {
            int upper=(int)Math.min(300000L,1000L<<(attempt-1));
            for (int sample=0;sample<32;sample++)
                assertThat(PostgresDispatch.retryDelay(1000,300000,attempt)).isBetween(upper/2,upper);
        }
    }
}
