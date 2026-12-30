package com.mergebase.foundation;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ManagedIngressIT {
    private ManagedIngress.Proof proof() {
        byte[] nonce=new byte[32];
        new SecureRandom().nextBytes(nonce);
        return new ManagedIngress.Proof("site","participant","v1",Instant.now().getEpochSecond(),nonce);
    }
    @Test void durableAcrossRollbackAndPoolRestart() throws Exception {
        var p=proof();
        try(var db=Database.open("test",System.getenv(),false,3,3000);var business=db.getConnection()) {
            business.setAutoCommit(false);
            business.createStatement().execute("select 1");
            assertTrue(ManagedIngress.reserve(db,p));
            business.rollback();
            assertFalse(ManagedIngress.reserve(db,p));
            assertThrows(java.sql.SQLException.class,()->business.createStatement().execute("select * from mergebase.ingress_nonce"));
            business.rollback();
        }
        try(var db=Database.open("test",System.getenv(),false,2,3000)){
            assertFalse(ManagedIngress.reserve(db,p));
            assertTrue(ManagedIngress.reserve(db,new ManagedIngress.Proof(p.site(),p.realm(),"v2",p.time(),p.digest())));
            assertFalse(ManagedIngress.reserve(db,new ManagedIngress.Proof(p.site(),p.realm(),"v3",p.time()-100,p.digest())));
            assertFalse(ManagedIngress.reserve(db,new ManagedIngress.Proof(p.site(),p.realm(),"v3",p.time()+100,p.digest())));
        }
    }
    @Test void storageFailureDoesNotAdmit() throws Exception {
        var p=proof();
        var db=Database.open("test",System.getenv(),false,1,1000);
        try(db;var held=db.getConnection()){
            assertFalse(held.isClosed());
            assertThrows(java.sql.SQLTransientConnectionException.class,()->ManagedIngress.reserve(db,p));
        }
        assertThrows(java.sql.SQLException.class,()->ManagedIngress.reserve(db,p));
        try(var fresh=Database.open("test",System.getenv(),false,1,3000)){
            assertTrue(ManagedIngress.reserve(fresh,p));
        }
    }
    @Test void concurrentReservations() throws Exception {
        var p=proof();
        try(var db=Database.open("test",System.getenv(),false,4,3000);var executor=Executors.newFixedThreadPool(4)){
            var start=new CyclicBarrier(4);
            Callable<Boolean> task=()->{start.await(5,TimeUnit.SECONDS);return ManagedIngress.reserve(db,p);};
            int accepted=0;
            for(var f:executor.invokeAll(java.util.Collections.nCopies(4,task))) if(f.get()) accepted++;
            assertEquals(1,accepted);
            assertFalse(ManagedIngress.reserve(db,p));
        }
    }
}
