package com.mergebase.organizations.application;

import java.util.*;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.mergebase.organizations.domain.Company;

public interface Companies {
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record Seat(UUID id,String label,String role,String verification,Company profile,List<String> members) {
        @Override public String toString() { return "Company seat"; }
    }
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record Page(List<Seat> items,String nextCursor) {
        @Override public String toString() { return "Seat page"; }
    }
    record View<T>(T body,String tag) {}
    final class Failure extends RuntimeException {
        public final int status;
        public Failure(int status) { this.status=status; }
    }
    View<Company> published(String slug);
    View<Page> seats(String token,Map<String,String> query);
    View<Company> edit(String token,UUID org,Map<String,Object> fields,String expected,UUID key,UUID trace);
}
