package com.tir.backend.model;

import lombok.Builder;

import java.math.BigDecimal;
import java.time.Instant;

@Builder
public record ReconRecord(
        String transactionId,
        Instant transactionDate,
        BigDecimal amount,
        Integer type,
        String walletReference,
        String profileName,
        String transactionDescription,
        String transactionNarrative,
        int sourceIndex
) {
}
