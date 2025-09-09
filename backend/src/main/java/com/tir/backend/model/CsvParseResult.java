package com.tir.backend.model;

import java.util.List;

public record CsvParseResult(
        List<ReconRecord> validRecords,
        List<InvalidRecord> invalidRecords
) {
}
