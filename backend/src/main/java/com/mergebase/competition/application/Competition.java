package com.mergebase.competition.application;

import java.util.*;

public interface Competition {
    record View(Object body,String tag) {}
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    View eligibility(String token,UUID bounty);
    View participate(String token,UUID bounty,String action,long edition,String tag,UUID key,UUID trace);
    View page(String token,UUID bounty,Map<String,String> query);
    int sweep();
}
