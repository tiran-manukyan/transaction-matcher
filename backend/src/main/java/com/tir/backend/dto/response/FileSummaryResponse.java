package com.tir.backend.dto.response;

public record FileSummaryResponse(
        int total,
        int matched,
        int perfect
) {
}
