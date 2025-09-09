package com.tir.backend.dto.response;

import com.tir.backend.model.InvalidRecord;
import com.tir.backend.model.ReconRecord;

import java.util.List;

public record ReconcileResponse(
        FileSummaryResponse file1Summary,
        FileSummaryResponse file2Summary,
        List<CloseMatchResponse> file1CloseMatches,
        List<CloseMatchResponse> file2CloseMatches,
        List<ReconRecord> file1Unmatched,
        List<ReconRecord> file2Unmatched,
        List<InvalidRecord> file1Invalid,
        List<InvalidRecord> file2Invalid
) {
}
