package com.mergebase.marketplace.application;

import java.util.*;

public interface Marketplace {
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    record View(Object body,String tag) {}
    Object read(String token,Map<String,Object> options);
    View library(String token);
    View change(String token,UUID issue,Map<String,Object> fields,String tag,UUID key,UUID trace);
}
