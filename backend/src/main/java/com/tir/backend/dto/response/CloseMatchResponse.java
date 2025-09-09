package com.tir.backend.dto.response;

import com.tir.backend.model.ReconRecord;

import java.util.List;

public record CloseMatchResponse(
        ReconRecord first,
        ReconRecord second,
        List<String> matchedBy
) {
}
