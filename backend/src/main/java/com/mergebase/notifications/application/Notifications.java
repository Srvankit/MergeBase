package com.mergebase.notifications.application;

import java.util.*;
import tools.jackson.databind.JsonNode;

public interface Notifications {
    record View(Object body,String tag) {}
    record Command(String operation,JsonNode input,String expected,UUID key,UUID trace) {}
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    View read(String token,String operation,UUID focus,Map<String,String> query);
    int project();
    View write(String token,Command command);
}
