package com.mergebase.bounties.domain;

import java.util.*;
import java.math.*;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;

class PolicyTest {
    private final UUID issue=UUID.randomUUID();
    private final Map<String,Object> spec=new HashMap<>();
    private final Map<String,Object> terms=new HashMap<>(Map.of("mode","open-race","slots",0,
            "durationDays",14,"rewardMinor",2500));
    private final Map<String,Object> proposal=new HashMap<>(Map.of("issueId",issue.toString(),"spec",spec,"terms",terms));

    PolicyTest() {
        for (String name:List.of("title","problem","background","solution","tests","constraints","exclusions",
                "skills","contribution","docs","language")) spec.put(name,"Example statement");
        for (String name:List.of("criteria","deliverables","tech")) spec.put(name,List.of("Example"));
        spec.put("difficulty","Advanced");
    }

    private void valid() {
        assertThat(Policy.validate("submit",null,proposal).target()).isEqualTo(issue);
    }
    private void invalid() {
        assertThatIllegalArgumentException().isThrownBy(()->Policy.validate("submit",null,proposal));
    }

    @Test void quoteBoundariesAndRounding() {
        assertThat(Policy.quote(2500)).isEqualTo(new Policy.Quote(2500,250,2750));
        assertThat(Policy.quote(500000)).isEqualTo(new Policy.Quote(500000,50000,550000));
        for (int cents:List.of(2501,2504,2505,2506,2509,2515,9999,499995,499999)) {
            int expected=BigDecimal.valueOf(cents,1).setScale(0,RoundingMode.HALF_UP).intValueExact();
            assertThat(Policy.quote(cents)).isEqualTo(new Policy.Quote(cents,expected,cents+expected));
        }
        for (Object n:List.of(0,-1,2499,500001,2500.01,"2500",Long.MAX_VALUE)) {
            terms.put("rewardMinor",n);
            invalid();
        }
    }

    @Test void modeCapacityAndDuration() {
        for (String mode:List.of("open-race","limited-competition","exclusive-assignment","invented")) {
            terms.put("mode",mode);
            for (int slots=-1;slots<=6;slots++) {
                terms.put("slots",slots);
                if (mode.equals("open-race") && slots==0 || mode.equals("exclusive-assignment") && slots==1
                        || mode.equals("limited-competition") && slots>=2 && slots<=5) valid();
                else invalid();
            }
        }
        terms.put("mode","open-race");
        terms.put("slots",0);
        for (int days:List.of(2,3,90,91)) {
            terms.put("durationDays",days);
            if (days==2 || days==91) invalid(); else valid();
        }
    }

    @Test void requiredSpecification() {
        for (String name:List.copyOf(spec.keySet())) {
            Object original=spec.remove(name);
            invalid();
            spec.put(name,original instanceof List<?>?List.of():"\u00a0\u200b");
            invalid();
            spec.put(name,original);
        }
        for (String name:List.of("criteria","deliverables","tech")) {
            spec.put(name,List.of("valid"," "));
            invalid();
            spec.put(name,List.of("valid"));
        }
        for (int n:List.of(9,10,150,151)) {
            spec.put("title","\uD83D\uDCD6".repeat(n));
            if (n==9 || n==151) invalid(); else valid();
        }
        spec.put("title","  123456789  ");
        invalid();
    }

    @Test void noClientAuthority() {
        for (String field:List.of("sponsorId","organizationId","repositoryId","edition","category","feeMinor","totalMinor","currency")) {
            proposal.put(field,"EUR");
            invalid();
            proposal.remove(field);
            terms.put(field,"EUR");
            invalid();
            terms.remove(field);
        }
        for (String category:List.of("practice","requested","funded","discover","unknown")) {
            proposal.put("category",category);
            invalid();
        }
    }

    @Test void decisionRequiresReasonAndConfirmation() {
        for (String reason:List.of("","  ","x".repeat(2001))) {
            var data=Map.<String,Object>of("decision","Denied","summary",reason,"findings","Reviewed","confirmed",true,"edition",1);
            assertThatIllegalArgumentException().isThrownBy(()->Policy.validate("decide",issue,data));
        }
        var data=Map.<String,Object>of("decision","Granted","summary","Summary","findings","Checked","confirmed",false,"edition",1);
        assertThatIllegalArgumentException().isThrownBy(()->Policy.validate("decide",issue,data));
    }
}
