package com.mergebase.admin.domain;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class ReportPolicyTest {
    @Test void onlyKnownGrantsHaveReadAccess() {
        assertThat(ReportPolicy.areas(null)).isEmpty();
        for (String value:new String[]{"","admin","Admin","Moderator ","Hunter","*","Empty inventory"})
            assertThat(ReportPolicy.areas(value)).isEmpty();
    }

    @Test void separateReadScopesNeverImplyCommands() {
        assertThat(ReportPolicy.areas("Moderator")).contains("users","risk","system").doesNotContain("verification","ledger");
        assertThat(ReportPolicy.areas("Verification administrator")).contains("verification","repositories").doesNotContain("users");
        assertThat(ReportPolicy.areas("Financial administrator")).contains("ledger","settlements").doesNotContain("disputes");
        assertThat(ReportPolicy.areas("Dispute administrator")).contains("disputes","risk").doesNotContain("payouts");
        assertThat(ReportPolicy.areas("Restricted Superadmin")).hasSize(23).contains("permissions","audit")
                .doesNotContain("Record review","Authorize settlement","Acknowledge evidence");
    }
}
