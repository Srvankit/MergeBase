package com.mergebase.audit.api;

/** Deliberately invalid dependencies, imported only by negative architecture checks. */
public final class ForbiddenController {
    public static final class PersistenceProbe {
        javax.sql.DataSource persistence;
    }
    com.mergebase.finance.domain.ForbiddenAggregate otherOwner;
}
