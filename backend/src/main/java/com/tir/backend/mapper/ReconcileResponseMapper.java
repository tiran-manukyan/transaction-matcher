package com.tir.backend.mapper;

import com.tir.backend.dto.response.CloseMatchResponse;
import com.tir.backend.dto.response.FileSummaryResponse;
import com.tir.backend.dto.response.ReconcileResponse;
import com.tir.backend.model.CloseMatch;
import com.tir.backend.model.InvalidRecord;
import com.tir.backend.model.ReconcileResult;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

import java.util.Comparator;
import java.util.List;

@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ReconcileResponseMapper {

    private static final Comparator<CloseMatch> ORDER_BY_FIRST_INDEX =
            Comparator.comparingInt((CloseMatch c) -> c.first().sourceIndex())
                    .thenComparingInt(c -> c.second().sourceIndex());

    private static final Comparator<CloseMatch> ORDER_BY_SECOND_INDEX =
            Comparator.comparingInt((CloseMatch c) -> c.second().sourceIndex())
                    .thenComparingInt(c -> c.first().sourceIndex());


    public static ReconcileResponse toResponse(
            ReconcileResult result,
            List<InvalidRecord> invalidFirst,
            List<InvalidRecord> invalidSecond
    ) {
        List<CloseMatchResponse> firstCloseMatches =
                result.first().closeMatches() == null ? List.of() :
                        result.first().closeMatches().stream()
                                .sorted(ORDER_BY_FIRST_INDEX)
                                .map(c -> new CloseMatchResponse(c.first(), c.second(), c.matchedBy()))
                                .toList();

        List<CloseMatchResponse> secondCloseMatches =
                result.second().closeMatches() == null ? List.of() :
                        result.second().closeMatches().stream()
                                .sorted(ORDER_BY_SECOND_INDEX)
                                .map(c -> new CloseMatchResponse(c.first(), c.second(), c.matchedBy()))
                                .toList();

        int perfectFirstCount = result.first().perfectCount();
        int perfectSecondCount = result.second().perfectCount();

        int firstCloseMatchesCount = count(firstCloseMatches);
        int secondCloseMatchesCount = count(secondCloseMatches);

        int firstUnmatchedCount = count(result.first().unmatched());
        int secondUnmatchedCount = count(result.second().unmatched());

        int invalidFirstCount = count(invalidFirst);
        int invalidSecondCount = count(invalidSecond);

        int matchedFirstCount = perfectFirstCount + firstCloseMatchesCount;
        int matchedSecondCount = perfectSecondCount + secondCloseMatchesCount;

        int totalFirstCount = perfectFirstCount + firstCloseMatchesCount + firstUnmatchedCount + invalidFirstCount;
        int totalSecondCount = perfectSecondCount + secondCloseMatchesCount + secondUnmatchedCount + invalidSecondCount;

        FileSummaryResponse firstSummary = new FileSummaryResponse(totalFirstCount, matchedFirstCount, perfectFirstCount);
        FileSummaryResponse secondSummary = new FileSummaryResponse(totalSecondCount, matchedSecondCount, perfectSecondCount);

        return new ReconcileResponse(
                firstSummary,
                secondSummary,
                firstCloseMatches,
                secondCloseMatches,
                result.first().unmatched(),
                result.second().unmatched(),
                invalidFirst,
                invalidSecond
        );
    }

    private static int count(List<?> list) {
        return list == null ? 0 : list.size();
    }
}
