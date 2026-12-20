package com.mergebase.repositories.application;

import java.util.*;

public interface Repositories {
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    record Receipt(UUID id,long version,String status) {}
    record Repo(UUID id,String githubId,String name,String verification) {}
    Map<String,Object> list(Map<String,String> query);
    Receipt install(String participant,String installation,String state,UUID key,UUID trace);
    Receipt webhook(String signature,String event,String delivery,byte[] body);
}
