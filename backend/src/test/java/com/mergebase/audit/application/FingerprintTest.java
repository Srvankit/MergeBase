package com.mergebase.audit.application;

import java.math.BigDecimal;
import java.util.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;
import static com.mergebase.audit.application.Commands.*;

class FingerprintTest {
    final Target target = new Target("check","audit",UUID.randomUUID());

    @Test void canonicalFields() {
        Map<String,Object> fields = new LinkedHashMap<>();
        fields.put("z",1);
        fields.put("a","é");
        String first = Fingerprint.of(target,3,fields);
        assertThat(first).matches("v1:[a-f0-9]{64}")
                .isEqualTo(Fingerprint.of(target,3,Map.of("a","é","z",new BigDecimal("1.00"))))
                .isNotEqualTo(Fingerprint.of(target,4,fields))
                .isNotEqualTo(Fingerprint.of(new Target("other","audit",target.id()),3,fields));
        fields.put("nullable",null);
        assertThat(Fingerprint.of(target,3,fields)).isNotEqualTo(first);
        fields.put("nullable","");
        assertThat(Fingerprint.of(target,3,fields)).isNotEqualTo(first);
        assertThatIllegalArgumentException().isThrownBy(() -> Fingerprint.of(target,1,Map.of("raw",0.1)));
    }

    @Test void semanticEncoding() {
        java.util.function.Function<Map<String,?>,String> hash=m -> Fingerprint.of(target,0,m);
        assertThat(hash.apply(Map.of("ab","c"))).isNotEqualTo(hash.apply(Map.of("a","bc")));
        assertThat(hash.apply(Map.of("a",0))).isEqualTo(hash.apply(Map.of("a",new BigDecimal("-0.00"))))
                .isNotEqualTo(hash.apply(Map.of("a","0"))).isNotEqualTo(hash.apply(Map.of("a",false)));
        assertThat(hash.apply(Map.of("x","é"))).isNotEqualTo(hash.apply(Map.of("x","e\u0301")));
        assertThat(hash.apply(Collections.singletonMap("x",null))).isNotEqualTo(hash.apply(Map.of()))
                .isNotEqualTo(hash.apply(Map.of("x","")));
        for (Object bad:List.of("\ud800","a".repeat(2049),new BigDecimal("1E-129"),List.of("nested")))
            assertThatIllegalArgumentException().isThrownBy(() -> hash.apply(Map.of("x",bad)));
    }

    @Test void strictKeysAndActors() {
        String id = target.id().toString();
        assertThat(Request.parseKey(id)).isEqualTo(target.id());
        for (String bad : new String[]{null,"",id+" "," "+id,"1-1-1-1-1",id.repeat(2)})
            assertThatThrownBy(() -> Request.parseKey(bad)).isInstanceOf(IllegalArgumentException.class);
        assertThatIllegalArgumentException().isThrownBy(() -> new Actor(Kind.USER,null,null));
        assertThatIllegalArgumentException().isThrownBy(() -> new Actor(Kind.WORKER,target.id(),null));
    }
}
