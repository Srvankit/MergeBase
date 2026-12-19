package com.mergebase.organizations.application;

import java.util.UUID;

/** Only for use inside the caller's current transaction. Never reuse a prior decision. */
public interface TenantAccess {
    enum Role { owner, recruiter, viewer }

    // A current seat is evidence of membership only. Business authorization is operation-specific.
    record Context(UUID user,UUID session,UUID organization,UUID membership,long revision,
                   Role role,String verification) {
        @Override public String toString() { return "Current company seat"; }
    }

    Context lockSeat(String participantCredential,UUID organization);
}
