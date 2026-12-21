package com.mergebase.learning.application;

import java.util.*;

public interface Learning {
    class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    record View(Object body,String tag) {}
    View page(String token,Map<String,String> fields);
    View change(String token,String route,Map<String,Object> fields,String tag,UUID key,UUID trace);
}
