package com.mergebase.repositories.application;

import java.time.Instant;
import java.util.*;

/** Server-owned inputs only. No URL, credentials or raw response crosses this port. */
public interface PullRequests {
    record Check(String source,String context,long producer,String head,String conclusion) {}
    record Required(String source,String context,long producer) {}
    record Evidence(long repository,long issue,long number,long pull,String author,String authorType,
                    String head,String base,String baseRef,String state,boolean draft,boolean closingRelation,
                    boolean closedIssue,Instant mergedAt,String mergeSha,Instant observedAt,List<Check> checks) {}
    Set<Required> policy(long repository);
    Evidence read(long installation,String name,long repository,long issue,long issueNumber,long number);
}
