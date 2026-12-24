package com.mergebase.identity.infrastructure;

import com.mergebase.repositories.application.PullRequests;
import com.mergebase.contributions.application.Contributions.Failure;
import java.time.Instant;
import java.util.*;
import org.springframework.transaction.support.TransactionSynchronizationManager;

final class ContributionFixture implements PullRequests {
    final Map<Long,String> authors=new java.util.concurrent.ConcurrentHashMap<>();
    volatile String author,mode="open",head="a".repeat(40);
    volatile Instant previousObservation,mergeTime;
    volatile Runnable observed=()->{};
    public Set<Required> policy(long repo) { return Set.of(new Required("check","build",303)); }
    public Evidence read(long installation,String name,long repo,long issue,long issueNumber,long number) {
        if (TransactionSynchronizationManager.isActualTransactionActive()) throw new AssertionError("Provider under lock");
        if (mode.equals("offline")) throw new Failure(503);
        long start=System.nanoTime();
        Instant now=Instant.now();
        boolean merged=Set.of("merged","spoof","closer","late").contains(mode);
        if (mode.equals("open")) previousObservation=now;
        if (merged && mergeTime==null) mergeTime=now.minusSeconds(1);
        var evidence=new Evidence(repo,issue,number,number+90000,authors.getOrDefault(number,author),"User",head,"c".repeat(40),"main",
                merged?"merged":"open",mode.equals("draft"),!mode.equals("wrong"),mode.equals("closer"),
                merged?mergeTime:null,merged?"d".repeat(40):null,
                mode.equals("older")?previousObservation:mode.equals("stale")?now.minusSeconds(61):now,
                List.of(new Check("check","build",mode.equals("spoof")?304:303,head,"success")));
        System.out.println("B11 provider fixture ns "+(System.nanoTime()-start));
        observed.run();
        return evidence;
    }
}
