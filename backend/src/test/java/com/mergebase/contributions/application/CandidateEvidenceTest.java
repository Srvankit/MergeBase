package com.mergebase.contributions.application;

import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class CandidateEvidenceTest {
    @Test void staleVerificationRequiresCommittedReceipt() {
        var stale=new Contributions.Failure(412);
        CandidateEvidence port=(id,tag)->{ throw stale; };
        assertThatThrownBy(()->port.verifyUnlessRecorded(UUID.randomUUID(),"stale",()->false)).isSameAs(stale);
        var recorded=new AtomicBoolean();
        assertThat(port.verifyUnlessRecorded(UUID.randomUUID(),"stale",()->recorded.getAndSet(true))).isNull();
    }

    @Test void receiptRaceCannotSuppressOtherFailures() {
        var denied=new Contributions.Failure(403);
        CandidateEvidence port=(id,tag)->{ throw denied; };
        var recorded=new AtomicBoolean();
        assertThatThrownBy(()->port.verifyUnlessRecorded(UUID.randomUUID(),"tag",()->recorded.getAndSet(true)))
                .isSameAs(denied);
    }
}
