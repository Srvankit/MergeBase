package com.mergebase.recruitment.application;

import java.util.*;
import tools.jackson.databind.JsonNode;

public interface Recruitment {
    record View(Object body,String tag) {}
    record Command(String operation,UUID organization,UUID id,JsonNode input,String expected,UUID key,UUID trace) {}
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    View read(String token,String operation,UUID organization,Map<String,String> query);
    View write(String token,Command command);
}
