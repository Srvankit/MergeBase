package com.mergebase.bounties.application;

import java.util.*;

public interface Governance {
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    record View(Object body,String tag) {}
    View page(String token,String kind,Map<String,String> query);
    View review(String token,UUID proposal);
    View write(String token,String action,UUID resource,Map<String,Object> input,String tag,UUID key,UUID trace);
}
