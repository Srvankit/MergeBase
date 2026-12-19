package com.mergebase.audit.infrastructure;

import java.util.function.Supplier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import static org.springframework.transaction.TransactionDefinition.*;

@Component
final class Boundaries {
    final JdbcTemplate sql;
    private final TransactionTemplate template;

    Boundaries(JdbcTemplate sql, PlatformTransactionManager manager) {
        this.sql = sql;
        template = new TransactionTemplate(manager);
        template.setIsolationLevel(ISOLATION_READ_COMMITTED);
        template.setPropagationBehavior(PROPAGATION_REQUIRED);
        template.setTimeout(10);
    }

    <T> T run(Supplier<T> task) {
        if (TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Transaction coordinator must be outermost");
        return template.execute(status -> {
            sql.execute("SET LOCAL lock_timeout='2s'");
            sql.execute("SET LOCAL statement_timeout='5s'");
            T result = task.get();
            if (status.isRollbackOnly()) throw new IllegalStateException("Rollback requested");
            return result;
        });
    }
}
