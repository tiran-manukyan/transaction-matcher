package com.tir.backend.service;

import com.tir.backend.model.CloseMatch;
import com.tir.backend.model.CsvHeader;
import com.tir.backend.model.ReconRecord;
import com.tir.backend.model.ReconcileResult;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public final class Reconciler {

    public static final int F_ID = 1;
    public static final int F_DATE = 1 << 1;
    public static final int F_TYPE = 1 << 2;
    public static final int F_WREF = 1 << 3;

    public static final BigDecimal TOLERANCE_STRICT = new BigDecimal("0.05");

    private static final int PERFECT_TIER = F_ID | F_DATE | F_TYPE | F_WREF;

    private static final int[] CLOSE_TIERS = new int[] {
            F_ID | F_DATE | F_TYPE | F_WREF,
            F_ID | F_DATE | F_TYPE,
            F_ID | F_DATE | F_WREF,
            F_ID | F_TYPE | F_WREF,
            F_ID | F_DATE,
            F_ID | F_TYPE,
            F_ID | F_WREF,
            F_ID
    };

    private static final Map<Integer, List<String>> MATCHED_BY_MAP = buildMatchedByMap();

    public ReconcileResult reconcile(List<ReconRecord> firstRecords,
                                     List<ReconRecord> secondRecords) {
        TierIndex secondTierIndex = new TierIndex(secondRecords);
        TierIndex firstTierIndex = new TierIndex(firstRecords);

        ReconcileResult.Unit firstComparedToSecond =
                reconcileOneDirection(firstRecords, secondTierIndex);

        ReconcileResult.Unit secondComparedToFirst =
                reconcileOneDirection(secondRecords, firstTierIndex);

        return new ReconcileResult(firstComparedToSecond, secondComparedToFirst);
    }

    private ReconcileResult.Unit reconcileOneDirection(List<ReconRecord> firstRecords,
                                                       TierIndex tierIndexOfSecond) {
        int perfectMatchCount = 0;
        List<CloseMatch> closeMatches = new ArrayList<>();
        List<ReconRecord> unmatched = new ArrayList<>();

        ROWS:
        for (ReconRecord firstRow : firstRecords) {

            List<ReconRecord> perfectCandidates = tierIndexOfSecond.get(PERFECT_TIER, keyOf(firstRow, PERFECT_TIER));
            if (perfectCandidates != null) {
                boolean found = perfectCandidates.stream()
                        .anyMatch(r -> withinTolerance(firstRow.amount(), r.amount(), TOLERANCE_STRICT));
                if (found) {
                    perfectMatchCount++;
                    continue;
                }
            }

            for (int mask : CLOSE_TIERS) {
                List<ReconRecord> candidates = tierIndexOfSecond.get(mask, keyOf(firstRow, mask));
                if (candidates == null) {
                    continue;
                }

                List<String> matchedBy = MATCHED_BY_MAP.get(mask);
                for (ReconRecord secondRow : candidates) {
                    closeMatches.add(new CloseMatch(firstRow, secondRow, matchedBy));
                }

                continue ROWS;
            }

            unmatched.add(firstRow);
        }

        return new ReconcileResult.Unit(perfectMatchCount, closeMatches, unmatched);
    }

    private final class TierIndex {
        private final List<ReconRecord> rows;
        private final Map<Integer, Map<Key, List<ReconRecord>>> cache =
                HashMap.newHashMap(CLOSE_TIERS.length + 1);

        TierIndex(List<ReconRecord> rows) {
            this.rows = rows;
        }

        List<ReconRecord> get(int mask, Key key) {
            return cache.computeIfAbsent(mask, this::build).get(key);
        }

        private Map<Key, List<ReconRecord>> build(int mask) {
            Map<Key, List<ReconRecord>> index = HashMap.newHashMap(rows.size());
            for (ReconRecord record : rows) {
                index.computeIfAbsent(keyOf(record, mask), __ -> new ArrayList<>(1)).add(record);
            }
            return index;
        }
    }

    private Key keyOf(ReconRecord r, int mask) {
        return new Key(
                ((mask & F_ID) != 0) ? r.transactionId() : null,
                ((mask & F_DATE) != 0) ? r.transactionDate() : null,
                ((mask & F_TYPE) != 0) ? r.type() : null,
                ((mask & F_WREF) != 0) ? r.walletReference().toLowerCase() : null,
                mask
        );
    }

    private static boolean withinTolerance(BigDecimal a, BigDecimal b, BigDecimal tolerance) {
        if (a == null || b == null) {
            return false;
        }
        return a.subtract(b).abs().compareTo(tolerance) <= 0;
    }

    private static Map<Integer, List<String>> buildMatchedByMap() {
        Map<Integer, List<String>> m = new HashMap<>(CLOSE_TIERS.length + 1);
        m.put(PERFECT_TIER, matchedBy(PERFECT_TIER));
        for (int mask : CLOSE_TIERS) {
            m.put(mask, matchedBy(mask));
        }
        return m;
    }

    private static List<String> matchedBy(int mask) {
        List<String> fields = new ArrayList<>(5);
        if ((mask & F_ID) != 0) {
            fields.add(CsvHeader.TRANSACTION_ID.displayName());
        }
        if ((mask & F_DATE) != 0) {
            fields.add(CsvHeader.TRANSACTION_DATE.displayName());
        }
        if ((mask & F_TYPE) != 0) {
            fields.add(CsvHeader.TRANSACTION_TYPE.displayName());
        }
        if ((mask & F_WREF) != 0) {
            fields.add(CsvHeader.WALLET_REFERENCE.displayName());
        }
        return fields;
    }

    private record Key(String id, Instant date, Integer type, String wref, int mask) {
    }
}