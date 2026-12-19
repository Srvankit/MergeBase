package com.mergebase.organizations.infrastructure;

import com.mergebase.organizations.application.Companies.Failure;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.text.Normalizer;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** Stateless pagination. Authorization is always resolved separately from cursor integrity. */
record SeatQuery(String search,String role,String verification,boolean newest,int limit,String cursor) {
    @Override public String toString() { return "Seat query"; }

    static SeatQuery parse(Map<String,String> fields) {
        String sort=fields.getOrDefault("sort","newest");
        String size=fields.getOrDefault("limit","20");
        String q=fields.getOrDefault("q","");
        String filter=fields.getOrDefault("filter","");
        String cursor=fields.get("cursor");
        if (!Set.of("newest","oldest").contains(sort) || !size.matches("[1-9][0-9]?|100")
                || q.length()>120 || q.chars().anyMatch(Character::isISOControl)
                || filter.length()>512 || cursor!=null && cursor.length()>512) throw new Failure(400);
        var values=new HashMap<String,String>();
        if (!filter.isEmpty()) for (String pair:filter.split("&",-1)) {
            var field=pair.split("=",-1);
            if (field.length!=2 || values.putIfAbsent(field[0],field[1])!=null) throw new Failure(400);
            var allowed=switch(field[0]) {
                case "role" -> Set.of("owner","recruiter","viewer");
                case "verification" -> Set.of("pending","verified","failed","restricted");
                default -> throw new Failure(400);
            };
            var alternatives=List.of(field[1].split(",",-1));
            if (alternatives.size()>allowed.size() || !allowed.containsAll(alternatives)) throw new Failure(400);
        }
        return new SeatQuery(Normalizer.normalize(q,Normalizer.Form.NFC).strip().replaceAll("\\s+"," "),
                values.get("role"),values.get("verification"),sort.equals("newest"),Integer.parseInt(size),cursor);
    }

    private String signature(String key,String snapshot,String suffix) {
        try {
            var mac=Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8),"HmacSHA256"));
            var data=String.join("\n","seats.v1",snapshot,search,role,verification,
                    Boolean.toString(newest),Integer.toString(limit),suffix);
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException impossible) { throw new IllegalStateException(); }
    }

    int offset(String key,String snapshot,Instant now) {
        if (cursor==null) return 0;
        if (!cursor.matches("[1-9][0-9]{0,8}[.][0-9]{10}[.][A-Za-z0-9_-]{43}")) throw new Failure(400);
        var parts=cursor.split("[.]");
        if (Long.parseLong(parts[1])<=now.getEpochSecond() || !MessageDigest.isEqual(
                signature(key,snapshot,parts[0]+"."+parts[1]).getBytes(StandardCharsets.US_ASCII),
                parts[2].getBytes(StandardCharsets.US_ASCII))) throw new Failure(400);
        return Integer.parseInt(parts[0]);
    }

    String next(String key,String snapshot,int offset,Instant now) {
        String suffix=(offset+limit)+"."+now.plusSeconds(300).getEpochSecond();
        return suffix+"."+signature(key,snapshot,suffix);
    }
}
