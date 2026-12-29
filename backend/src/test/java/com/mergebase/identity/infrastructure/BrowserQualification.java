package com.mergebase.identity.infrastructure;

import com.mergebase.verification.GatewayFixture;
import java.io.*;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

/** Explicit disposable-cluster run only. No HTTP fixture endpoints. */
class BrowserQualification {
    static String message(BufferedReader reader) throws IOException {
        for (String line;(line=reader.readLine())!=null;)
            if (line.startsWith("B16:")) return line.substring(4);
        return null;
    }
    @Test void independentRealms() throws Exception {
        var fixture=new IdentityIT();
        try {
            fixture.startOn(8080);
            fixture.catalogue();
            var builder=new ProcessBuilder("node","tests/b16-spring.mjs").directory(new File("../frontend"));
            builder.environment().keySet().removeIf(k->k.startsWith("MB_") && !k.startsWith("MB_TLS_"));
            builder.redirectError(ProcessBuilder.Redirect.INHERIT);
            var child=builder.start();
            child.onExit().orTimeout(360,TimeUnit.SECONDS).exceptionally(e->{child.destroyForcibly();return child;});
            try (var from=child.inputReader(); var to=new PrintWriter(child.outputWriter(),true)) {
                String challenge=message(from);
                if(challenge==null) throw new AssertionError("Missing OAuth challenge");
                to.println(fixture.browserCode(challenge));
                assertEquals("project",message(from));
                fixture.projectNotices();
                to.println("projected");
                assertEquals("restart",message(from));
                fixture.restartBrowserApplication();
                to.println("restarted");
                assertEquals("staff",message(from));
                var gateway=fixture.browserGateway();
                var actor=gateway.active("Moderator");
                var binding=UUID.randomUUID();
                var staff=gateway.bootstrap(actor,binding,null);
                to.println(staff.cookies().substring("__Host-staff=".length()));
                String second=message(from);
                if(second==null) throw new AssertionError("Missing staff challenge");
                var parts=second.split(" ");
                var request=new GatewayFixture.Challenge(UUID.fromString(parts[0]),parts[1]);
                to.println(gateway.proof(actor,request,binding,"ok"));
                assertEquals("financial",message(from));
                var verifier=gateway.login(gateway.active("Verification administrator"));
                to.println(verifier.cookies());
                fixture.new CompanyTenancy().browserDecisions(from,to);
                assertEquals("recruitment",message(from));
                fixture.new CompanyTenancy().browserRecruitment(from,to);
                assertEquals("work",message(from));
                fixture.restartBrowserApplication();
                fixture.new CompanyTenancy().browserWork(from,to);
                assertEquals(0,child.waitFor());
            } finally { if(child.isAlive())child.destroyForcibly(); }
        } finally { fixture.close(); }
    }
}
