package com.mergebase.learning.domain;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.*;

public record Submission(UUID id,int edition,String action,Map<String,Object> data) {
    @Override public String toString() { return "Learning submission"; }

    private static String text(Object value) {
        if (!(value instanceof String s) || s.codePointCount(0,s.length())>2000 || s.indexOf(0)>=0
                || !StandardCharsets.UTF_8.newEncoder().canEncode(s)) throw new IllegalArgumentException();
        return s;
    }

    public static Submission parse(String route,Map<String,Object> fields) {
        var raw=text(fields.get("contentId"));
        UUID id=UUID.fromString(raw);
        if (!id.toString().equalsIgnoreCase(raw) || !(fields.get("edition") instanceof Integer ed) || ed<1)
            throw new IllegalArgumentException();
        var data=new TreeMap<String,Object>();
        String action;
        switch(route) {
            case "learning" -> {
                action=text(fields.get("action"));
                if (fields.size()!=3 || !Set.of("enroll","begin","complete","save","start","quiz").contains(action))
                    throw new IllegalArgumentException();
            }
            case "assessments" -> {
                action=text(fields.get("action"));
                if (fields.size()!=4 || !Set.of("draft","grade").contains(action)
                        || !(fields.get("answers") instanceof Map<?,?> answers) || answers.size()>5)
                    throw new IllegalArgumentException();
                answers.forEach((question,values) -> {
                    if (!(values instanceof List<?> list) || list.size()>10) throw new IllegalArgumentException();
                    var selected=new TreeSet<String>();
                    for (var item:list) if (!selected.add(text(item))) throw new IllegalArgumentException();
                    data.put(text(question),selected);
                });
            }
            case "practice" -> {
                action="submit";
                String notes=text(fields.get("notes")),choice=text(fields.get("choice"));
                if (notes.codePoints().allMatch(c -> Character.isWhitespace(c) || Character.isSpaceChar(c)) || !Set.of("","a","b").contains(choice) || !(fields.get("checked") instanceof Boolean))
                    throw new IllegalArgumentException();
                data.put("notes",notes);
                data.put("choice",choice);
                data.put("sample",text(fields.get("sample")));
                data.put("checked",fields.get("checked"));
                if (fields.containsKey("url")) {
                    String url=text(fields.get("url"));
                    URI uri=URI.create(url);
                    if (!url.startsWith("https://") || uri.getHost()==null || uri.getUserInfo()!=null || uri.getPort()>65535)
                        throw new IllegalArgumentException();
                    data.put("url",url);
                }
                if (fields.size()!=data.size()+2) throw new IllegalArgumentException();
            }
            default -> throw new IllegalArgumentException();
        }
        return new Submission(id,ed,action,Collections.unmodifiableMap(data));
    }
}
