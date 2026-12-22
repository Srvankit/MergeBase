package com.mergebase.finance.application;
import java.util.UUID;

public interface PaymentProvider {
    enum Dispatch { PENDING, UNKNOWN }
    record Evidence(UUID funding,String operation,long amount,String currency,String state,String digest) {}
    Dispatch initiate(UUID funding,long gross);
    Evidence authenticate(UUID delivery,String signature,byte[] raw);
}
