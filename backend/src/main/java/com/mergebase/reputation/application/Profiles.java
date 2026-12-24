package com.mergebase.reputation.application;

import java.util.UUID;
import tools.jackson.databind.JsonNode;

public interface Profiles {
    record View(Object body,String tag) {}
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    View published(String slug,boolean passport);
    View owner(String token);
    View update(String token,JsonNode prefs,String expected,UUID key,UUID trace);
    int project();
}
