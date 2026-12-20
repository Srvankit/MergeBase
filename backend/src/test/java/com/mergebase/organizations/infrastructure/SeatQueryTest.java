package com.mergebase.organizations.infrastructure;

import com.mergebase.organizations.application.Companies.Failure;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class SeatQueryTest {
    @Test void cursorBoundToActorSnapshotQueryAndExpiry() {
        String key=UUID.randomUUID().toString();
        Instant now=Instant.ofEpochSecond(1900000000);
        var page=SeatQuery.parse(Map.of());
        String value=page.next(key,"account-one",0,now);
        var next=SeatQuery.parse(Map.of("cursor",value));
        assertThat(next.offset(key,"account-one",now.plusSeconds(299))).isEqualTo(20);
        assertThatThrownBy(() -> next.offset(key,"account-one",now.plusSeconds(300))).isInstanceOf(Failure.class);
        assertThatThrownBy(() -> next.offset(key,"account-two",now)).isInstanceOf(Failure.class);
        assertThatThrownBy(() -> SeatQuery.parse(Map.of("cursor",value,"q","different"))
                .offset(key,"account-one",now)).isInstanceOf(Failure.class);
    }

    @Test void signingConfigurationAndReplacement() {
        var env=new org.springframework.mock.env.MockEnvironment();
        env.setActiveProfiles("test");
        String first=PostgresCompanies.cursorKey(env);
        String replacement=PostgresCompanies.cursorKey(env);
        var now=Instant.ofEpochSecond(1900000000);
        var page=SeatQuery.parse(Map.of());
        var next=SeatQuery.parse(Map.of("cursor",page.next(first,"snapshot",0,now)));
        env.setProperty("MB_COMPANY_CURSOR_KEY",replacement);
        assertThatThrownBy(() -> next.offset(PostgresCompanies.cursorKey(env),"snapshot",now)).isInstanceOf(Failure.class);
        for (String bad:List.of("","short",first.substring(1),first)) {
            env.setProperty("MB_IDENTITY_PROOF",first);
            env.setProperty("MB_COMPANY_CURSOR_KEY",bad);
            assertThatThrownBy(() -> PostgresCompanies.cursorKey(env)).isInstanceOf(IllegalStateException.class)
                    .hasMessage("Invalid company cursor configuration");
        }
        assertThatThrownBy(() -> PostgresCompanies.cursorKey(new org.springframework.mock.env.MockEnvironment()))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test void boundedFiltersAndSearch() {
        var query=SeatQuery.parse(Map.of("filter","role=owner,viewer&verification=pending","q","  a  b "));
        assertThat(query.search()).isEqualTo("a b");
        assertThat(query.role()).isEqualTo("owner,viewer");
        assertThat(query.verification()).isEqualTo("pending");
        for (String filter:List.of("role=admin","role=owner&role=viewer","verification=trusted","actor=me"))
            assertThatThrownBy(() -> SeatQuery.parse(Map.of("filter",filter))).isInstanceOf(Failure.class);
    }
}
