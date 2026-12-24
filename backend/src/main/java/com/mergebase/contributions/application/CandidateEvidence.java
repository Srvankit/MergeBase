package com.mergebase.contributions.application;

import java.time.Instant;
import java.util.UUID;

/** Internal port. Returns the oldest observation for the locked comparison. */
public interface CandidateEvidence {
    Instant verifyCandidates(UUID bounty,String tag);

    /** A concurrent identical command may commit between receipt lookup and the tag read. */
    default Instant verifyUnlessRecorded(UUID bounty,String tag,java.util.function.BooleanSupplier recorded) {
        if (recorded.getAsBoolean()) return null;
        try { return verifyCandidates(bounty,tag); }
        catch (Contributions.Failure failure) {
            if (failure.status==412 && recorded.getAsBoolean()) return null;
            throw failure;
        }
    }
}
