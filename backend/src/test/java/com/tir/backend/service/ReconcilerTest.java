package com.tir.backend.service;

import com.tir.backend.model.CloseMatch;
import com.tir.backend.model.CsvHeader;
import com.tir.backend.model.ReconRecord;
import com.tir.backend.model.ReconcileResult;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ReconcilerTest {

    private static ReconRecord rec(
            String id, String isoDate, BigDecimal amount, Integer type, String wref, int sourceIndex
    ) {
        return ReconRecord.builder()
                .transactionId(id)
                .transactionDate(Instant.parse(isoDate))
                .amount(amount)
                .type(type)
                .walletReference(wref)
                .profileName("profile-" + sourceIndex)
                .transactionDescription("desc-" + sourceIndex)
                .transactionNarrative("narrative-" + sourceIndex)
                .sourceIndex(sourceIndex)
                .build();
    }

    private final Reconciler reconciler = new Reconciler();

    @Test
    void givenIdenticalRecords_whenReconcile_thenPerfectCountsAndNoCloseOrUnmatched() {
        // Given
        ReconRecord a1 = rec("TX1", "2024-01-01T00:00:00Z", BigDecimal.valueOf(10), 1, "W1", 1);
        ReconRecord b1 = rec("TX1", "2024-01-01T00:00:00Z", BigDecimal.valueOf(10), 1, "W1", 101);

        List<ReconRecord> first = List.of(a1);
        List<ReconRecord> second = List.of(b1);

        // When
        ReconcileResult result = reconciler.reconcile(first, second);

        // Then
        assertEquals(1, result.first().perfectCount());
        assertTrue(result.first().closeMatches().isEmpty());
        assertTrue(result.first().unmatched().isEmpty());

        assertEquals(1, result.second().perfectCount());
        assertTrue(result.second().closeMatches().isEmpty());
        assertTrue(result.second().unmatched().isEmpty());
    }

    @Test
    void givenCloseCandidateOnTopTier_whenReconcile_thenEmitsCloseWithCorrectMatchedByAndStopsAtFirstTier() {
        // Given
        ReconRecord src = rec("TX2", "2024-02-02T00:00:00Z", BigDecimal.valueOf(20), 2, "W-A", 2);
        ReconRecord topTierCandidate = rec("TX2", "2024-02-02T00:00:00Z", BigDecimal.valueOf(20), 2, "W-B", 200);
        ReconRecord weakerTierOnly = rec("TX2", "2024-02-02T00:00:00Z", BigDecimal.valueOf(999), 999, "W-Z", 201);

        List<ReconRecord> first = List.of(src);
        List<ReconRecord> second = List.of(topTierCandidate, weakerTierOnly);

        // When
        ReconcileResult result = reconciler.reconcile(first, second);

        // Then
        assertEquals(0, result.first().perfectCount());
        assertEquals(1, result.first().closeMatches().size());

        CloseMatch cm = result.first().closeMatches().getFirst();
        assertEquals(src, cm.first());
        assertEquals(topTierCandidate, cm.second());
        assertEquals(
                List.of(
                        CsvHeader.TRANSACTION_ID.displayName(),
                        CsvHeader.TRANSACTION_DATE.displayName(),
                        CsvHeader.TRANSACTION_TYPE.displayName()
                ),
                cm.matchedBy()
        );

        assertTrue(result.first().unmatched().isEmpty());
    }

    @Test
    void givenNoCandidates_whenReconcile_thenRecordIsUnmatched() {
        // Given
        ReconRecord lone = rec("TX9", "2024-09-09T00:00:00Z", BigDecimal.valueOf(90), 9, "W9", 9);
        List<ReconRecord> first = List.of(lone);
        List<ReconRecord> second = List.of(
                rec("OTHER", "2024-01-01T00:00:00Z", BigDecimal.ONE, 1, "WO", 500)
        );

        // When
        ReconcileResult result = reconciler.reconcile(first, second);

        // Then
        assertEquals(0, result.first().perfectCount());
        assertTrue(result.first().closeMatches().isEmpty());
        assertEquals(List.of(lone), result.first().unmatched());
    }

    @Test
    void givenMultipleCandidatesSameKey_whenReconcile_thenOneCloseMatchPerCandidate() {
        // Given
        ReconRecord src = rec("TX3", "2024-03-03T00:00:00Z", BigDecimal.valueOf(30), 3, "W-A", 3);

        ReconRecord cand1 = rec("TX3", "2024-03-03T00:00:00Z", BigDecimal.valueOf(30), 3, "W-X", 301);
        ReconRecord cand2 = rec("TX3", "2024-03-03T00:00:00Z", BigDecimal.valueOf(30), 3, "W-Y", 302);

        List<ReconRecord> first = List.of(src);
        List<ReconRecord> second = List.of(cand1, cand2);

        // When
        ReconcileResult result = reconciler.reconcile(first, second);

        // Then
        assertEquals(0, result.first().perfectCount());
        assertEquals(2, result.first().closeMatches().size());
        assertTrue(result.first().unmatched().isEmpty());

        // Stable shape of each close match
        for (CloseMatch m : result.first().closeMatches()) {
            assertEquals(src, m.first());
            assertTrue(m.second().equals(cand1) || m.second().equals(cand2));
            assertEquals(
                    List.of(
                            CsvHeader.TRANSACTION_ID.displayName(),
                            CsvHeader.TRANSACTION_DATE.displayName(),
                            CsvHeader.TRANSACTION_TYPE.displayName()
                    ),
                    m.matchedBy()
            );
        }
    }

    @Test
    void givenAsymmetricSets_whenReconcile_thenBothDirectionsAreComputedIndependently() {
        // Given
        ReconRecord a = rec("TX10", "2024-10-01T00:00:00Z", BigDecimal.TEN, 1, "W1", 10);
        ReconRecord b = rec("TX10", "2024-10-01T00:00:00Z", BigDecimal.TEN, 1, "W1", 110);

        ReconRecord firstOnly = rec("TX11", "2024-11-01T00:00:00Z", BigDecimal.valueOf(11), 1, "WX", 11);
        ReconRecord secondClose = rec("TX11", "2024-11-01T00:00:00Z", BigDecimal.valueOf(11), 1, "WY", 210);

        List<ReconRecord> first = List.of(a, firstOnly);
        List<ReconRecord> second = List.of(b, secondClose);

        // When
        ReconcileResult result = reconciler.reconcile(first, second);

        // Then
        assertEquals(1, result.first().perfectCount());
        assertEquals(1, result.first().closeMatches().size());
        assertTrue(result.first().unmatched().isEmpty());

        // Then
        assertEquals(1, result.second().perfectCount());
        assertEquals(1, result.second().closeMatches().size());
        assertTrue(result.second().unmatched().isEmpty());
    }

    @Test
    void givenEmptyInputs_whenReconcile_thenAllCountsZeroAndListsEmpty() {
        // Given
        List<ReconRecord> first = List.of();
        List<ReconRecord> second = List.of();

        // When
        ReconcileResult result = reconciler.reconcile(first, second);

        // Then
        assertEquals(0, result.first().perfectCount());
        assertTrue(result.first().closeMatches().isEmpty());
        assertTrue(result.first().unmatched().isEmpty());

        assertEquals(0, result.second().perfectCount());
        assertTrue(result.second().closeMatches().isEmpty());
        assertTrue(result.second().unmatched().isEmpty());
    }
}
