package com.mergebase.finance.infrastructure;

import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.context.ApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;
import static java.nio.charset.StandardCharsets.UTF_8;

public final class MovementProbe {
    private final ApplicationContext app;
    private final PostgresFinance service;
    private final ObjectNode intent;
    public MovementProbe(ApplicationContext app,UUID bid,String tag) {
        this.app=app;
        service=app.getBean(PostgresFinance.class);
        intent=(ObjectNode)service.dispatch(bid,tag,UUID.randomUUID());
    }
    public boolean close(UUID bid) { return service.closeReconciled(bid,UUID.randomUUID()); }
    public void send(String outcome,UUID movement,boolean independent,boolean mismatch) throws Exception {
        var id=UUID.randomUUID();
        var fact=intent.deepCopy().put("event",id.toString()).put("observedAt",app.getBean(org.springframework.jdbc.core.JdbcTemplate.class)
                .queryForObject("SELECT clock_timestamp()",java.sql.Timestamp.class).toInstant().toString()).put("state",outcome);
        if (movement!=null) fact.put("movement",movement.toString());
        if (mismatch) fact.put("beneficiary",UUID.randomUUID().toString());
        var bytes=fact.toString().getBytes(UTF_8);
        String channel=independent?"observation":"payout";
        var key=app.getEnvironment().getRequiredProperty(independent?"MB_SIM_OBSERVATION_KEY":"MB_SIM_PAYOUT_KEY");
        var mac=Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(Base64.getDecoder().decode(key),"HmacSHA256"));
        mac.update(("sim-"+channel+".v1:"+id+":").getBytes(UTF_8));
        String signature=channel+"-v1="+HexFormat.of().formatHex(mac.doFinal(bytes));
        if (independent) service.reconcile(id,signature,bytes,UUID.randomUUID());
        else service.delivery(id,signature,bytes,UUID.randomUUID());
    }
}
