package com.mergebase.finance.application;
import java.util.*;

public interface Finance {
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    record View(Object body,String tag) {}
    View fund(String token,UUID proposal,int edition,String tag,UUID key,UUID trace);
    View read(String token,String kind,UUID id,Map<String,String> params);
    View delivery(UUID delivery,String signature,byte[] bytes,UUID trace);
}
