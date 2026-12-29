package com.mergebase.admin.infrastructure;

import com.mergebase.admin.application.StaffAccess;
import com.mergebase.audit.application.Commands.Target;
import com.mergebase.audit.application.Fingerprint;
import com.mergebase.verification.GatewayFixture;
import java.util.*;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;

public final class ResolutionProbe {
    private final Operators service;
    private final GatewayFixture gateway;
    private final GatewayFixture.Account account;
    private final GatewayFixture.Browser browser;
    private final UUID person;
    private final ObjectMapper mapper;

    public ResolutionProbe(ApplicationContext app,GatewayFixture gateway,UUID bid,String task,UUID person) throws Exception {
        this.gateway=gateway;
        this.person=person;
        mapper=app.getBean(ObjectMapper.class);
        service=app.getBean(Operators.class);
        account=gateway.active(switch(task) {
            case "reserve" -> "Financial administrator";
            case "acknowledge" -> "Dispute administrator";
            default -> "Moderator";
        });
        app.getBean(JdbcTemplate.class).queryForObject("SELECT test_resolution_staff(?,?,?,?)",Object.class,
                bid,account.id(),person,task);
        browser=gateway.login(account);
    }

    public String controlledBrowserCookie() { return browser.cookies(); }
    public String controlledDecision(String task,UUID id,String tag,String reason,UUID key) throws Exception {
        return assertion(task,id,tag,Map.of("reason",reason),key,0);
    }

    public UUID staff() { return account.id(); }
    public tools.jackson.databind.JsonNode report(String area,UUID target) throws Exception {
        var r=gateway.send("/admin/reports/"+area+"?targetId="+target,browser.cookies(),null);
        if (r.statusCode()!=200) throw new AssertionError("Report status "+r.statusCode());
        return mapper.readTree(r.body()).get("items").get(0);
    }
    public int acknowledge(UUID target,String tag,UUID key) throws Exception {
        String proof=assertion("acknowledge",target,tag,Map.of("reason","Inquiry received"),key,0);
        return gateway.send("/admin/disputes/"+target+"/acknowledgements",browser.cookies(),
                "{\"confirmed\":true,\"reason\":\"Inquiry received\"}","Origin",GatewayFixture.ORIGIN,
                "X-CSRF-Token",browser.csrf(),"If-Match",tag,"X-Decision-Proof",proof,"Idempotency-Key",key.toString()).statusCode();
    }

    private String token() { return browser.cookies().split("=")[1]; }

    private String assertion(String task,UUID target,String tag,Map<String,?> body,UUID key,int age) throws Exception {
        var actor=service.resolve(token());
        String resource=switch(task) {
            case "reserve" -> "settlement";
            case "resolve" -> "bounty";
            case "release" -> "claim";
            default -> "dispute";
        };
        var digest=Fingerprint.of(new Target("resolution."+task,resource,target),actor.epoch(),
                Map.of("tag",tag,"body",Operators.bodyDigest(mapper.writeValueAsString(new TreeMap<>(body)))));
        return GatewayFixture.decision(account,person,actor.sessionId(),task,key,digest,age,
                (String)body.get("code"));
    }

    public StaffAccess.Receipt internal(String task,UUID target,String tag,Map<String,?> body,UUID key) throws Exception {
        return service.decide(token(),task,target,body,tag,key,UUID.randomUUID(),assertion(task,target,tag,body,key,0));
    }

    public int reserve(UUID winner,String tag,UUID key,int age) throws Exception {
        String proof=assertion("reserve",winner,tag,Map.of("reason","Verified payable"),key,age);
        return gateway.send("/admin/settlements/"+winner+"/authorization",browser.cookies(),
                "{\"confirmed\":true,\"reason\":\"Verified payable\"}","Origin",GatewayFixture.ORIGIN,
                "X-CSRF-Token",browser.csrf(),"If-Match",tag,"X-Decision-Proof",proof,"Idempotency-Key",key.toString()).statusCode();
    }
}
