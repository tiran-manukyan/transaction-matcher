package com.tir.backend.model;

import org.apache.commons.csv.CSVRecord;

import java.util.Arrays;
import java.util.EnumMap;
import java.util.Map;
import java.util.stream.Collectors;

public enum CsvHeader {
    PROFILE_NAME("ProfileName"),
    TRANSACTION_DATE("TransactionDate"),
    TRANSACTION_AMOUNT("TransactionAmount"),
    TRANSACTION_NARRATIVE("TransactionNarrative"),
    TRANSACTION_DESCRIPTION("TransactionDescription"),
    TRANSACTION_ID("TransactionID"),
    TRANSACTION_TYPE("TransactionType"),
    WALLET_REFERENCE("WalletReference");

    private final String displayName;

    CsvHeader(String displayName) {
        this.displayName = displayName;
    }

    public String displayName() {
        return displayName;
    }

    private static final Map<String, CsvHeader> BY_DISPLAY_NAME = Arrays.stream(values())
            .collect(Collectors.toMap(h -> h.displayName.toLowerCase(), h -> h));

    public static EnumMap<CsvHeader, Integer> resolveIndexes(CSVRecord header) {
        EnumMap<CsvHeader, Integer> map = new EnumMap<>(CsvHeader.class);
        for (int i = 0; i < header.size(); i++) {
            CsvHeader h = BY_DISPLAY_NAME.get(header.get(i).trim().toLowerCase());
            if (h != null) {
                map.put(h, i);
            }
        }
        return map;
    }
}
