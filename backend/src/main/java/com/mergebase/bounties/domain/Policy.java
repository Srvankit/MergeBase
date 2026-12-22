package com.mergebase.bounties.domain;

import java.nio.charset.StandardCharsets;
import java.util.*;

/** Version 1. USD cents throughout. No funding or execution state. */
public final class Policy {
    private Policy() {}
    public record Quote(int rewardMinor,int feeMinor,int totalMinor) {}
    public record Command(String action,UUID target) {}
    private static final Set<String> SPEC=Set.of("title","problem","background","solution","deliverables","criteria",
            "tests","constraints","exclusions","skills","contribution","docs","tech","language","difficulty");
    private static final Set<String> LISTS=Set.of("deliverables","criteria","tech");
    private static void require(boolean ok) {
        if (!ok) throw new IllegalArgumentException();
    }

    public static Quote quote(int cents) {
        require(cents>=2500 && cents<=500000);
        int fee=(cents+5)/10;
        return new Quote(cents,fee,cents+fee);
    }

    private static String text(Object v,boolean partial) {
        if (!(v instanceof String s)) throw new IllegalArgumentException();
        require(s.indexOf(0)<0 && StandardCharsets.UTF_8.newEncoder().canEncode(s)
                && s.codePointCount(0,s.length())<=2000);
        require(partial || s.codePoints().anyMatch(Policy::visible));
        return s;
    }

    private static boolean visible(int c) {
        return !Character.isWhitespace(c) && !Character.isSpaceChar(c) && !Character.isISOControl(c)
                && Character.getType(c)!=Character.FORMAT;
    }

    private static UUID uuid(Object value) {
        String raw=text(value,false);
        UUID id=UUID.fromString(raw);
        require(id.toString().equalsIgnoreCase(raw));
        return id;
    }

    private static int integer(Object value) {
        if (value instanceof Integer n) return n;
        throw new IllegalArgumentException();
    }

    private static void terms(Object value) {
        if (!(value instanceof Map<?,?> t)) throw new IllegalArgumentException();
        require(t.size()==4);
        quote(integer(t.get("rewardMinor")));
        int days=integer(t.get("durationDays")), slots=integer(t.get("slots"));
        require(days>=3 && days<=90);
        require(switch(text(t.get("mode"),false)) {
            case "exclusive-assignment" -> slots==1;
            case "limited-competition" -> slots>=2 && slots<=5;
            case "open-race" -> slots==0;
            default -> false;
        });
    }

    private static void spec(Object value,boolean partial) {
        if (!(value instanceof Map<?,?> fields)) throw new IllegalArgumentException();
        require(partial || fields.keySet().equals(SPEC));
        fields.forEach((raw,item)->{
            String key=text(raw,false);
            require(SPEC.contains(key));
            if (LISTS.contains(key)) {
                if (!(item instanceof List<?> list)) throw new IllegalArgumentException();
                require(list.size()<=12 && (partial || !list.isEmpty()));
                list.forEach(v->text(v,partial));
            } else {
                String s=text(item,partial);
                if (key.equals("difficulty")) require(Set.of("Beginner","Intermediate","Advanced","Expert").contains(s));
                if (key.equals("title")) {
                    var points=s.codePoints().toArray();
                    int start=0,end=points.length;
                    while (start<end && !visible(points[start])) start++;
                    while (end>start && !visible(points[end-1])) end--;
                    require(points.length<=150 && (partial || end-start>=10));
                }
            }
        });
    }

    public static Command validate(String action,UUID resource,Map<String,Object> fields) {
        switch(action) {
            case "save" -> {
                require(Set.of("id","issueId","fields","terms","step","version").containsAll(fields.keySet()));
                int step=integer(fields.get("step"));
                require(step>=1 && step<=7);
                var issue=uuid(fields.get("issueId"));
                spec(fields.get("fields"),true);
                if (fields.containsKey("terms")) terms(fields.get("terms"));
                if (fields.containsKey("id")) {
                    Object version=fields.get("version");
                    require(version instanceof Integer n && n>0 || version instanceof Long l && l>0 && l<=9007199254740991L);
                    return new Command("edit",uuid(fields.get("id")));
                }
                require(!fields.containsKey("version"));
                return new Command("create",issue);
            }
            case "submit" -> {
                require(fields.size()==3);
                terms(fields.get("terms"));
                spec(fields.get("spec"),false);
                return new Command(action,uuid(fields.get("issueId")));
            }
            case "discard" -> require(fields.equals(Map.of("confirmed",true)));
            case "decide" -> {
                require(fields.size()==5 && Boolean.TRUE.equals(fields.get("confirmed")));
                require(Set.of("Granted","Denied","Revoked").contains(text(fields.get("decision"),false)));
                require(integer(fields.get("edition"))>0);
                text(fields.get("summary"),false);
                text(fields.get("findings"),false);
            }
            default -> throw new IllegalArgumentException();
        }
        return new Command(action,Objects.requireNonNull(resource));
    }
}
