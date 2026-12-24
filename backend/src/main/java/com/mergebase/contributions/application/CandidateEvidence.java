package com.mergebase.contributions.application;

import java.time.Instant;
import java.util.UUID;

/** Internal port. Returns the oldest observation for the locked comparison. */
public interface CandidateEvidence {
    Instant verifyCandidates(UUID bounty,String tag);
}
