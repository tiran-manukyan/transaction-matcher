package com.tir.backend.mapper;

import com.tir.backend.dto.response.CloseMatchResponse;
import com.tir.backend.dto.response.FileSummaryResponse;
import com.tir.backend.dto.response.ReconcileResponse;
import com.tir.backend.model.CloseMatch;
import com.tir.backend.model.InvalidRecord;
import com.tir.backend.model.ReconRecord;
import com.tir.backend.model.ReconcileResult;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ReconcileResponseMapperTest {

    private static ReconRecord buildRecord(int sourceIndex) {
        return ReconRecord.builder()
                .transactionId("tx-" + sourceIndex)
                .transactionDate(Instant.parse("2024-01-01T00:00:00Z"))
                .amount(BigDecimal.valueOf(sourceIndex))
                .type(sourceIndex % 2)
                .walletReference("wallet-" + sourceIndex)
                .profileName("profile-" + sourceIndex)
                .transactionDescription("desc-" + sourceIndex)
                .transactionNarrative("narrative-" + sourceIndex)
                .sourceIndex(sourceIndex)
                .build();
    }

    private static InvalidRecord buildInvalid(int sourceIndex) {
        return new InvalidRecord(sourceIndex, List.of(), List.of());
    }

    @Test
    void givenValidReconcileResult_whenMapped_thenSummariesAndSortingAreCorrect() {
        // Given
        List<CloseMatch> file1CloseMatches = List.of(
                new CloseMatch(buildRecord(5), buildRecord(2), List.of("ID", "Amount")),
                new CloseMatch(buildRecord(3), buildRecord(9), List.of("Date"))
        );
        List<ReconRecord> file1Unmatched = List.of(buildRecord(20));
        List<InvalidRecord> file1Invalid = List.of(buildInvalid(100));

        List<CloseMatch> file2CloseMatches = List.of(
                new CloseMatch(buildRecord(8), buildRecord(7), List.of("Type")),
                new CloseMatch(buildRecord(4), buildRecord(1), List.of("Wallet")),
                new CloseMatch(buildRecord(6), buildRecord(4), List.of("ID"))
        );
        List<ReconRecord> file2Unmatched = List.of(buildRecord(30), buildRecord(31));
        List<InvalidRecord> file2Invalid = List.of(buildInvalid(200), buildInvalid(201));

        ReconcileResult input = new ReconcileResult(
                new ReconcileResult.Unit(2, file1CloseMatches, file1Unmatched),
                new ReconcileResult.Unit(1, file2CloseMatches, file2Unmatched)
        );

        // When
        ReconcileResponse response = ReconcileResponseMapper.toResponse(input, file1Invalid, file2Invalid);

        // Then
        FileSummaryResponse summary1 = response.file1Summary();
        FileSummaryResponse summary2 = response.file2Summary();

        assertEquals(6, summary1.total());
        assertEquals(4, summary1.matched());
        assertEquals(2, summary1.perfect());

        assertEquals(8, summary2.total());
        assertEquals(4, summary2.matched());
        assertEquals(1, summary2.perfect());

        List<CloseMatchResponse> file1CloseSorted = response.file1CloseMatches();
        assertEquals(2, file1CloseSorted.size());
        assertEquals(3, file1CloseSorted.get(0).first().sourceIndex());
        assertEquals(5, file1CloseSorted.get(1).first().sourceIndex());
        assertEquals(List.of("Date"), file1CloseSorted.get(0).matchedBy());

        List<CloseMatchResponse> file2CloseSorted = response.file2CloseMatches();
        assertEquals(3, file2CloseSorted.size());
        assertEquals(1, file2CloseSorted.get(0).second().sourceIndex());
        assertEquals(4, file2CloseSorted.get(1).second().sourceIndex());
        assertEquals(7, file2CloseSorted.get(2).second().sourceIndex());

        assertEquals(1, response.file1Unmatched().size());
        assertEquals(2, response.file2Unmatched().size());
        assertEquals(1, response.file1Invalid().size());
        assertEquals(2, response.file2Invalid().size());
    }

    @Test
    void givenNullLists_whenMapped_thenSafeDefaultsAndZeroSummaries() {
        // Given
        ReconcileResult input = new ReconcileResult(
                new ReconcileResult.Unit(0, null, null),
                new ReconcileResult.Unit(0, null, List.of())
        );

        // When
        ReconcileResponse response = ReconcileResponseMapper.toResponse(input, null, null);

        // Then
        assertNotNull(response);
        assertEquals(0, response.file1Summary().total());
        assertEquals(0, response.file1Summary().matched());
        assertEquals(0, response.file1Summary().perfect());

        assertEquals(0, response.file2Summary().total());
        assertEquals(0, response.file2Summary().matched());
        assertEquals(0, response.file2Summary().perfect());

        assertTrue(isNullOrEmpty(response.file1CloseMatches()));
        assertTrue(isNullOrEmpty(response.file2CloseMatches()));
        assertTrue(isNullOrEmpty(response.file1Unmatched()));
        assertTrue(isNullOrEmpty(response.file2Unmatched()));
        assertTrue(isNullOrEmpty(response.file1Invalid()));
        assertTrue(isNullOrEmpty(response.file2Invalid()));
    }

    private static boolean isNullOrEmpty(java.util.Collection<?> c) {
        return c == null || c.isEmpty();
    }
}
