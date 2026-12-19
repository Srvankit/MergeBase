package com.mergebase.admin.domain;

import java.util.List;
import java.util.Set;
import java.util.stream.Stream;

/** F17 scoped report reads only. Approval and moderation are separate policies. */
public final class ReportPolicy {
    private ReportPolicy() {}

    private static final Set<String> COMMON=Set.of("dashboard","system","analytics","notifications");
    private static final Set<String> MODERATION=Set.of("users","repositories","bounties","contributions","winners","risk");
    private static final Set<String> VERIFICATION=Set.of("repositories","verification");
    private static final Set<String> FINANCE=Set.of("winners","settlements","payouts","refunds","transactions","ledger","reconciliation");
    private static final Set<String> DISPUTES=Set.of("disputes","appeals","risk");

    public static List<String> areas(String grant) {
        if (grant==null) return List.of();
        Stream<String> extra=switch (grant) {
            case "Moderator" -> MODERATION.stream();
            case "Verification administrator" -> VERIFICATION.stream();
            case "Financial administrator" -> FINANCE.stream();
            case "Dispute administrator" -> DISPUTES.stream();
            case "Restricted Superadmin" -> Stream.of(MODERATION,VERIFICATION,FINANCE,DISPUTES,
                    Set.of("audit","policies","permissions","activity")).flatMap(Set::stream);
            default -> null;
        };
        if (extra==null) return List.of();
        return Stream.concat(COMMON.stream(),extra).distinct().sorted().toList();
    }
}
