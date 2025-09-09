package com.tir.backend.model;

import java.util.List;

public record InvalidRecord(
        int sourceIndex,
        List<String> rawValues,
        List<FieldError> errors
) {

    public record FieldError(
            String column,
            String message
    ) {
    }
}
