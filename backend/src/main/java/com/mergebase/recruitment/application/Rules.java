package com.mergebase.recruitment.application;

import java.util.*;
import com.mergebase.recruitment.application.Recruitment.Failure;
import tools.jackson.databind.JsonNode;

public final class Rules {
    private Rules() {}
    private static void check(boolean ok) { if (!ok) throw new Failure(400); }

    public static Map<String,Object> body(String op,JsonNode node) {
        check(node!=null && node.isObject());
        String action=node.path("action").asString("");
        String names=switch(op) {
            case "discoverability" -> "granted confirmed";
            case "send" -> "slug title message confirmed";
            case "respond" -> "decision confirmed";
            case "advance" -> switch(action) {
                case "move" -> "action stage";
                case "withdraw" -> "action confirmed";
                default -> throw new Failure(400);
            };
            case "shortlist" -> switch(action) {
                case "save","remove","compare","exclude" -> "action slug";
                case "create" -> "action title description";
                case "edit" -> "action collectionId title description";
                case "archive" -> "action collectionId confirmed";
                case "addMember","removeMember" -> "action collectionId slug";
                default -> throw new Failure(400);
            };
            default -> throw new Failure(400);
        };
        Map<String,Object> result=new TreeMap<>();
        for (var key:names.split(" ")) {
            var n=node.path(key);
            if (key.equals("granted") || key.equals("confirmed")) {
                check(n.isBoolean() && (!key.equals("confirmed") || n.asBoolean()));
                result.put(key,n.asBoolean());
                continue;
            }
            check(n.isString());
            String raw=n.asString();
            check(raw.length()<=2000 && raw.chars().noneMatch(c->Character.isISOControl(c)
                    || c==0x2028 || c==0x2029));
            String value=raw.strip();
            check(java.nio.charset.StandardCharsets.UTF_8.newEncoder().canEncode(value));
            int length=value.codePointCount(0,value.length());
            check(switch(key) {
                case "slug" -> value.matches("dev-[0-9a-f]{32}");
                case "collectionId" -> value.matches("[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}");
                case "stage" -> Set.of("Accepted","Discussion","Evaluation preview","Closed").contains(value);
                case "decision" -> Set.of("accepted","declined").contains(value);
                case "title" -> !value.isBlank() && (!op.equals("send") || length>=4 && length<=80);
                case "message" -> length>=20 && length<=500;
                default -> true;
            });
            if (op.equals("send") && !key.equals("slug")) check(!value.matches("(?i).*(?:[@<>]|https?://|www\\.|(?:\\d[ .()+-]*){7}).*"));
            result.put(key,value);
        }
        check(node.size()==result.size());
        return result;
    }

    public static Map<String,Object> query(String op,Map<String,String> q) {
        String limit=q.getOrDefault("limit","20"),sort=q.getOrDefault("sort","newest"),
            terms=q.getOrDefault("q",""),filters=q.getOrDefault("filter","");
        check(limit.matches("[1-9][0-9]?|100") && Set.of("oldest","newest").contains(sort)
                && terms.length()<=120 && filters.length()<=512 && !terms.contains("\0") && !filters.contains("\0"));
        Map<String,List<String>> fields=new TreeMap<>();
        if (!filters.isEmpty()) for (String part:filters.split(";",-1)) {
            var pair=part.split("=",-1);
            check(pair.length==2 && !fields.containsKey(pair[0]));
            String name=pair[0];
            check(switch(op) {
                case "talent" -> Set.of("slug","skill","work","selfReported","repository","learning","assessment","practice","passport").contains(name);
                case "collections" -> Set.of("kind","id","archived").contains(name);
                default -> name.equals("status");
            });
            var values=Arrays.stream(pair[1].split(",",-1)).map(s->s.strip().toLowerCase(Locale.ROOT)).distinct().sorted().toList();
            for (var value:values) check(switch(name) {
                case "slug" -> value.matches("dev-[0-9a-f]{32}");
                case "skill" -> !value.isBlank();
                case "repository" -> value.matches("[a-z0-9_.-]+/[a-z0-9_.-]+");
                case "status" -> Set.of("sent","accepted","declined","withdrawn").contains(value);
                case "id" -> value.matches("[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}");
                case "kind" -> Set.of("saved","comparison","custom").contains(value);
                default -> Set.of("true","false").contains(value);
            });
            fields.put(name,values);
        }
        return new TreeMap<>(Map.of("terms",terms.isBlank()?List.of():Arrays.stream(terms.strip().toLowerCase(Locale.ROOT)
            .split("\\s+")).distinct().sorted().toList(),"filters",fields,"sort",sort,"limit",Integer.valueOf(limit)));
    }
}
