package com.mergebase.admin.application;

import java.time.Instant;
import java.util.*;

public interface StaffAccess {
    record Operator(UUID operatorId,List<String> capabilities,Instant expiresAt,Instant mfaAt) {}
    record Principal(UUID sessionId,long epoch,Operator operator) {
        @Override public String toString() { return "Operator principal"; }
    }
    record Redirect(String url,Instant expiresAt) {
        @Override public String toString() { return "Gateway challenge"; }
    }
    record Issued(Operator operator,String credential) {
        @Override public String toString() { return "Operator session"; }
    }
    record Receipt(UUID id,long version,String status) {}
    final class Denied extends RuntimeException {
        public final int status;
        public Denied(int status) { this.status=status; }
    }

    String origin();
    boolean enabled();
    String staffCsrf(String staffCookie);
    String sessionCsrf(String token);
    Principal resolve(String token);
    Redirect challenge(String staffCookie,String previous,String path,UUID key,UUID correlation);
    Issued verify(String staffCookie,String previous,UUID challenge,String assertion,UUID key,UUID correlation);
    Receipt logout(String token,UUID key,UUID correlation);
    Principal read(String token,String area,UUID correlation);
    Receipt financial(String token,String task,UUID target,String reason,String tag,UUID key,UUID trace,String assertion);
    Receipt inspect(String token,String area,UUID target,String reason,String tag,UUID key,UUID trace);
    Object reports(String token,String area,UUID target);
    void denied(UUID correlation);
}
