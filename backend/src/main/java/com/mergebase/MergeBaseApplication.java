package com.mergebase;

import com.mergebase.foundation.Database;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(exclude = org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration.class)
public class MergeBaseApplication {
    public static void main(String[] args) {
        if (args.length == 1 && args[0].equals("migrate")) {
            Database.migrate(System.getenv());
            return;
        }
        SpringApplication.run(MergeBaseApplication.class, args);
    }
}
