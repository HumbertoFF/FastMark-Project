package com.fastmark.shared.util;

import java.security.SecureRandom;
import java.util.HexFormat;

public class HashUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    public static String generateCancelHash() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }
}
