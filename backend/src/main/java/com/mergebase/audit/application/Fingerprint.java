package com.mergebase.audit.application;

import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

/** Flat, bounded semantic projections, supplied by the owning command adapter. */
public final class Fingerprint {
    private Fingerprint() {}

    public static String of(Commands.Target target, long precondition, Map<String, ?> fields) {
        if (fields.size() > 64) throw new IllegalArgumentException("Too many fields");
        try {
            var digest = MessageDigest.getInstance("SHA-256");
            var out = new DataOutputStream(new DigestOutputStream(OutputStream.nullOutputStream(), digest));
            text(out, "mergebase.command.v1");
            text(out, target.operation());
            out.writeLong(precondition);
            for (var entry : new TreeMap<>(fields).entrySet()) {
                text(out, entry.getKey());
                switch (entry.getValue()) {
                    case null -> out.writeByte(0);
                    case Boolean b -> out.writeByte(b ? 1 : 2);
                    case String s -> { out.writeByte(3); text(out,s); }
                    case UUID id -> { out.writeByte(4); text(out,id.toString()); }
                    case Integer i -> number(out,BigDecimal.valueOf(i));
                    case Long l -> number(out,BigDecimal.valueOf(l));
                    case BigDecimal n -> number(out,n);
                    default -> throw new IllegalArgumentException("Unsupported command field");
                }
            }
            return "v1:" + HexFormat.of().formatHex(digest.digest());
        } catch (IOException | NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private static void number(DataOutputStream out, BigDecimal n) throws IOException {
        if (n.precision()>128 || Math.abs((long)n.scale())>128) throw new IllegalArgumentException("Number too large");
        out.writeByte(5);
        text(out,n.stripTrailingZeros().toPlainString());
    }

    private static void text(DataOutputStream out, String s) throws IOException {
        if (s.length()>2048 || !StandardCharsets.UTF_8.newEncoder().canEncode(s))
            throw new IllegalArgumentException("Invalid text");
        byte[] bytes = s.getBytes(StandardCharsets.UTF_8);
        out.writeInt(bytes.length);
        out.write(bytes);
    }
}
