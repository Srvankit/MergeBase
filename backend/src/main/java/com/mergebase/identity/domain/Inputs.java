package com.mergebase.identity.domain;

import java.net.URI;
import java.util.*;
import tools.jackson.databind.JsonNode;

/** Only ordinary workspace preferences are editable here. */
public final class Inputs {
    private Inputs() {}
    private static final Map<String,List<String>> QUESTIONS=Map.of(
        "Hunter",List.of("Preferred difficulty","Learn by"),
        "Funder",List.of("Funding goal","Project category","Funding as","Funding preference"),
        "Maintainer",List.of("Management focus","Project category","Review style"),
        "Learner",List.of("Learning goal","Practice focus"),
        "Company",List.of("Discovery goal","Hiring interest"));

    public static boolean safe(String path) {
        return path.length()<=160 && path.matches("/[a-z0-9/-]*") && !path.contains("//")
            && (path.matches("/(|workspace|marketplace|practice|bounties/(create|drafts|funded-[1-9][0-9]{0,7})|issues/discover-[1-9][0-9]{0,7}|requests/(create|requested-[1-9][0-9]{0,7})|practice/practice-[1-9][0-9]{0,7})")
            || path.matches("/workspace/(notifications|settings(/(account|profile|appearance|accessibility|notifications|communication|privacy|connections|security|sessions|data))?)")
            || path.matches("/learn(/(catalogue|skills|paths|(paths|modules|lessons)/[a-z0-9-]+))?")
            || path.matches("/workspace/learner(/(continue|progress|achievements|readiness|skills|saved|paths|practice|assessments|(paths|modules|lessons|assessments|practice|results)/[a-z0-9-]+))?")
            || path.matches("/workspace/hunter(/(interests|profile(/privacy)?|passport|skills|achievements|portfolio|claims|queues|history|saved|reputation|earnings|settlements|contributions|submissions(/([ch][0-9]+-r[0-9]+|new))?))?")
            || path.matches("/workspace/maintainer(/((repositories|consent|issues|reviews|bounties|history)(/[a-z0-9-]{1,90})?|analytics|reliability|contributors|integrations|trust|pull-requests))?")
            || path.matches("/workspace/funder(/(bounties(/[a-z0-9-]{1,80})?|transactions(/[a-z0-9-]{1,90})?|funding|drafts|participants|consent|settlements|refunds|disputes|analytics|reports|requests|cancellation))?")
            || path.matches("/workspace/company(/(organization|verification|members|onboarding|talent|compare|shortlist|collections|pipeline|interests|opportunities|analytics|activity|trials|evaluation)(/[a-z0-9-]+)?)?"));
    }

    public static boolean valid(String action,JsonNode input) {
        if (!input.isObject()) return false;
        return switch (action) {
            case "settings","onboarding" -> progress(input);
            case "role" -> input.size()==1 && QUESTIONS.containsKey(input.path("role").asString(""));
            case "start","link" -> input.size()==1 && safe(input.path("returnPath").asString(""));
            case "complete","logout","unlink" -> input.size()==1 && input.path("confirmed").isBoolean()
                    && input.path("confirmed").asBoolean();
            default -> false;
        };
    }

    private static boolean text(JsonNode value) { return value.isString() && value.asString().length()<=2000; }

    private static boolean list(JsonNode value) {
        if (!value.isArray() || value.size()>240) return false;
        for (var item:value) if (!text(item)) return false;
        return true;
    }

    private static boolean secureLink(JsonNode link) {
        if (!text(link)) return false;
        try {
            var uri=URI.create(link.asString());
            return "https".equals(uri.getScheme()) && uri.getHost()!=null && uri.getUserInfo()==null;
        } catch (IllegalArgumentException invalid) { return false; }
    }

    private static boolean publication(JsonNode value) {
        if (!value.isObject() || value.size()!=13 || !list(value.path("featured"))
                || !value.path("version").isIntegralNumber() || !value.path("version").asString().equals("1")) return false;
        for (String field:List.of("learning","milestones","education","bio","interests","skills","history",
                "badges","passport","connection","financial"))
            if (!value.path(field).isBoolean()) return false;
        return true;
    }

    private static boolean progress(JsonNode p) {
        for (String field:p.propertyNames()) {
            var v=p.get(field);
            boolean valid=switch(field) {
                case "name","handle","stage","headline","bio","company","experience" -> text(v);
                case "objectives","skills","interests","roles" -> list(v);
                case "notifications" -> v.isBoolean();
                case "active" -> QUESTIONS.containsKey(v.asString(""));
                case "link" -> secureLink(v);
                case "answers" -> v.isObject() && v.size()<=100 && v.propertyNames().stream()
                        .allMatch(k -> k.length()<=128 && text(v.get(k)));
                case "publication" -> publication(v);
                default -> false;
            };
            if (!valid) return false;
        }
        if (!p.has("handle") || !p.has("roles") || p.path("name").asString("").isBlank()) return false;
        var roles=new HashSet<String>();
        for (var role:p.get("roles"))
            if (!QUESTIONS.containsKey(role.asString()) || !roles.add(role.asString())) return false;
        if (p.has("active") && !roles.contains(p.get("active").asString())) return false;
        String stage=p.path("stage").asString("");
        if (!stage.equals("Review"))
            return roles.contains(stage) || Set.of("Welcome","Roles","GitHub","Profile","Skills","Preferences").contains(stage);
        if (!p.has("active") || p.path("objectives").isEmpty() || p.path("skills").isEmpty()
                || p.path("skills").size()>12 || !p.get("handle").asString().matches("[a-z][a-z0-9-]{2,23}")
                || p.get("name").asString().trim().length()<2 || p.get("name").asString().length()>50
                || roles.contains("Company") && p.path("company").asString("").trim().length()<2) return false;
        for (String role:roles) for (String question:QUESTIONS.get(role))
            if (p.path("answers").path(role+"."+question).asString("").isBlank()) return false;
        return true;
    }
}
