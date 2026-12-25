package com.mergebase.recruitment.application;

import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.*;

class RulesTest {
    private final ObjectMapper mapper=new ObjectMapper();
    @Test void contactScreeningIsLimitedToFreeText() {
        var body=mapper.createObjectNode().put("slug","dev-"+"1".repeat(32))
                .put("confirmed",true).put("title","Java developer").put("message","Please consider our opportunity.");
        assertThat(Rules.body("send",body)).containsEntry("slug",body.get("slug").asString());
        for (String rejected:new String[]{"Please contact person@example.org","Call the team at 1234567890","<script>example</script>",
                "First line"+(char)0x2028+"second line of introduction",
                "First line"+(char)0x2029+"second line of introduction",
                Character.toString(0x1F600).repeat(10)}) {
            body.put("message",rejected);
            assertThatThrownBy(()->Rules.body("send",body)).isInstanceOf(Recruitment.Failure.class);
        }
    }

    @Test void rejectClientBindingAndUnconfirmedChoices() {
        var body=mapper.createObjectNode().put("granted",true).put("confirmed",false);
        assertThatThrownBy(()->Rules.body("discoverability",body)).isInstanceOf(Recruitment.Failure.class);
        body.put("confirmed",true).put("consentVersion",20);
        assertThatThrownBy(()->Rules.body("discoverability",body)).isInstanceOf(Recruitment.Failure.class);
    }

    @Test void filtersAndLimitsAreStrict() {
        assertThat(Rules.query("talent",Map.of())).containsEntry("limit",20);
        assertThat(Rules.query("talent",Map.of("limit","100","q"," A  b a ","filter","skill=Java,Git;work=true")))
            .containsEntry("terms",java.util.List.of("a","b")).containsEntry("limit",100);
        for (var invalid:java.util.List.of(Map.of("limit","101"),Map.of("limit","0"),Map.of("sort","best"),
                Map.of("filter","availability=true"),Map.of("filter","work=1"),Map.of("filter","skill=;"),
                Map.of("filter","skill=a;skill=b"),Map.of("q","x".repeat(121)))) {
            assertThatThrownBy(()->Rules.query("talent",invalid)).isInstanceOf(Recruitment.Failure.class);
        }
    }
}
