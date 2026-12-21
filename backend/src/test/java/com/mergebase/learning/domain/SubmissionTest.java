package com.mergebase.learning.domain;

import java.util.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class SubmissionTest {
    private final String id=UUID.randomUUID().toString();

    @Test void exactCommands() {
        var fields=Map.<String,Object>of("contentId",id,"edition",1,"action","complete");
        assertThat(Submission.parse("learning",fields).id().toString()).isEqualTo(id);
        for (String field:List.of("passed","accountId","progress","score","achievements","userId","verified")) {
            var forged=new HashMap<>(fields);
            forged.put(field,true);
            assertThatIllegalArgumentException().isThrownBy(()->Submission.parse("learning",forged));
        }
    }

    @Test void answerSets() {
        var fields=new HashMap<String,Object>(Map.of("contentId",id,"edition",1,"action","grade"));
        fields.put("answers",Map.of("q",List.of("B","A")));
        var command=Submission.parse("assessments",fields);
        fields.put("answers",Map.of("q",List.of("A","B")));
        assertThat(Submission.parse("assessments",fields)).isEqualTo(command);
        for (Object invalid:List.of(List.of("A","A"),List.of(true),"A",List.of("a".repeat(2001)))) {
            fields.put("answers",Map.of("q",invalid));
            assertThatIllegalArgumentException().isThrownBy(()->Submission.parse("assessments",fields));
        }
    }

    @Test void unicodeBoundsMatchPostgres() {
        var fields=new HashMap<String,Object>(Map.of("contentId",id,"edition",1,"notes","reflection",
                "checked",true,"choice","a","sample","\uD83D\uDCDA".repeat(2000)));
        assertThat(Submission.parse("practice",fields).action()).isEqualTo("submit");
        fields.put("notes","\u00a0");
        assertThatIllegalArgumentException().isThrownBy(()->Submission.parse("practice",fields));
    }

    @Test void inertEvidence() {
        var fields=new HashMap<String,Object>(Map.of("contentId",id,"edition",1,"notes","reflection",
                "checked",false,"choice","","sample","<plain text>"));
        assertThat(Submission.parse("practice",fields).toString()).doesNotContain("reflection","plain text");
        for (String invalid:List.of("file:///text","http://example.invalid","https://u@example.invalid","https://","https://a b")) {
            fields.put("url",invalid);
            assertThatIllegalArgumentException().isThrownBy(()->Submission.parse("practice",fields));
        }
    }
}
