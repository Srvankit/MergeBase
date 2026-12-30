package com.mergebase;

import com.mergebase.foundation.Database;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(exclude = org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration.class)
public class MergeBaseApplication {
    public static void main(String[] args) {
        var env=System.getenv();
        boolean migration=args.length==1 && args[0].equals("migrate");
        com.mergebase.foundation.api.Release.validate(env,migration);
        if (com.mergebase.foundation.api.Release.deployed(env.get("SPRING_PROFILES_ACTIVE")) && args.length>0 && !migration)
            throw new IllegalStateException("Release arguments not permitted");
        if (args.length == 1 && args[0].equals("migrate")) {
            Database.migrate(System.getenv());
            return;
        }
        SpringApplication.run(MergeBaseApplication.class, args);
    }
}
