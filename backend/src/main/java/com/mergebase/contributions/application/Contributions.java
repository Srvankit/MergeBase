package com.mergebase.contributions.application;

import java.util.*;
import tools.jackson.databind.JsonNode;

public interface Contributions {
    record View(Object body,String tag) {}
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    View read(String token,UUID claim,Map<String,String> query);
    View write(String token,UUID target,boolean review,JsonNode body,String tag,UUID key,UUID trace);
}
