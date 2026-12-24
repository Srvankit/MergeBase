package com.mergebase.contributions.application;

import com.mergebase.contributions.application.Contributions.Failure;
import com.mergebase.repositories.application.PullRequests;
import com.mergebase.repositories.application.PullRequests.*;
import java.util.*;
import tools.jackson.databind.JsonNode;

public final class Verification {
    private Verification() {}
    private static void require(boolean valid,int status) { if (!valid) throw new Failure(status); }
    private static boolean sha(String s) { return s!=null && s.matches("[a-f0-9]{40}"); }

    public static Evidence observe(PullRequests provider,JsonNode context,long number,boolean review) {
        for (String key:List.of("repo","issue","issueNumber","installation"))
            require(context.path(key).isIntegralNumber() && context.get(key).asLong()>0,503);
        long repo=context.get("repo").asLong(), issue=context.get("issue").asLong();
        var e=provider.read(context.get("installation").asLong(),context.get("name").asString(),repo,issue,context.get("issueNumber").asLong(),number);
        require(e!=null && e.observedAt()!=null && sha(e.head()) && sha(e.base()) && e.pull()>0
                && e.baseRef()!=null && !e.baseRef().isBlank() && e.baseRef().length()<=255
                && e.author()!=null && e.authorType()!=null && e.state()!=null,502);
        require(e.repository()==repo && e.issue()==issue && e.number()==number && e.closingRelation()
                && context.get("subject").asString().equals(e.author()) && "User".equals(e.authorType())
                && !e.draft() && Set.of("open","merged").contains(e.state()),422);
        require("merged".equals(e.state()) ? e.mergedAt()!=null && sha(e.mergeSha())
                && !e.mergedAt().isAfter(e.observedAt()) : e.mergedAt()==null && e.mergeSha()==null,502);
        if (context.has("pr")) {
            require(context.get("pr").asLong()==e.pull() && context.get("number").asLong()==e.number()
                    && context.get("base").asString().equals(e.baseRef()),409);
            require(review==context.get("head").asString().equals(e.head()),409);
        }
        return e;
    }

    public static String checks(Set<Required> required,Evidence e) {
        if (required==null || required.isEmpty() || e.checks()==null) return "unavailable";
        for (var r:required) {
            if (r.producer()<=0 || r.context()==null || r.context().isBlank()
                    || !("check".equals(r.source()) || "status".equals(r.source()))) return "ambiguous";
            var results=e.checks().stream().filter(c->r.source().equals(c.source()) && r.context().equals(c.context())
                    && r.producer()==c.producer() && e.head().equals(c.head())).toList();
            if (results.isEmpty()) return "missing";
            if (results.size()!=1) return "ambiguous";
            if (!"success".equals(results.getFirst().conclusion())) return "not-passing";
        }
        return "passed";
    }
}
