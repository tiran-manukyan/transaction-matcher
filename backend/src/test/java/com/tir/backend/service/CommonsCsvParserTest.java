package com.tir.backend.service;

import com.tir.backend.exception.CsvValidationException;
import com.tir.backend.model.CsvParseResult;
import com.tir.backend.model.InvalidRecord;
import com.tir.backend.model.ReconRecord;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CommonsCsvParserTest {

    private final CommonsCsvParser parser = new CommonsCsvParser();

    private static InputStream csv(String... lines) {
        String content = String.join("\n", lines);
        return new ByteArrayInputStream(content.getBytes(StandardCharsets.UTF_8));
    }

    @Test
    void givenValidRow_whenParse_thenYieldsOneValidRecord() throws Exception {
        // Given
        InputStream in = csv(
                "ProfileName,TransactionDate,TransactionAmount,TransactionNarrative,TransactionDescription,TransactionID,TransactionType,WalletReference",
                "Personal,2024-01-01 12:30:45,123.45,Note,Desc,123456789012345,1,WLT-001"
        );

        // When
        CsvParseResult result = parser.parse(in);

        // Then
        assertEquals(1, result.validRecords().size());
        assertTrue(result.invalidRecords().isEmpty());
        ReconRecord r = result.validRecords().getFirst();
        assertEquals("123456789012345", r.transactionId());
        assertEquals(Instant.parse("2024-01-01T12:30:45Z"), r.transactionDate());
        assertEquals(new BigDecimal("123.45"), r.amount());
        assertEquals(1, r.type());
        assertEquals("WLT-001", r.walletReference());
        assertEquals("Personal", r.profileName());
        assertEquals("Note", r.transactionNarrative());
        assertEquals("Desc", r.transactionDescription());
        assertEquals(2, r.sourceIndex()); // header is row 1, first data row -> 2
    }

    @Test
    void givenMultipleInvalidFields_whenParse_thenInvalidRecordWithFieldErrors() throws Exception {
        // Given
        InputStream in = csv(
                "ProfileName,TransactionDate,TransactionAmount,TransactionNarrative,TransactionDescription,TransactionID,TransactionType,WalletReference",
                "P1,not-a-date,abc,Narr,Descr,ID_NOT_NUMERIC,9,"
        );

        // When
        CsvParseResult result = parser.parse(in);

        // Then
        assertTrue(result.validRecords().isEmpty());
        assertEquals(1, result.invalidRecords().size());
        InvalidRecord inv = result.invalidRecords().getFirst();
        assertEquals(2, inv.sourceIndex());
        List<InvalidRecord.FieldError> errs = inv.errors();
        assertEquals(5, errs.size());
        assertTrue(errs.stream().anyMatch(e -> e.column().equals("TransactionID") && e.message().contains("digits (15–20")));
        assertTrue(errs.stream().anyMatch(e -> e.column().equals("TransactionDate") && e.message().contains("yyyy-MM-dd HH:mm:ss")));
        assertTrue(errs.stream().anyMatch(e -> e.column().equals("TransactionAmount") && e.message().contains("number")));
        assertTrue(errs.stream().anyMatch(e -> e.column().equals("TransactionType") && e.message().contains("Must be '0' or '1'")));
        assertTrue(errs.stream().anyMatch(e -> e.column().equals("WalletReference") && e.message().contains("not blank")));
    }

    @Test
    void givenEmptyCsv_whenParse_thenThrowsCsvValidationException() {
        // Given
        InputStream in = csv();

        // When / Then
        assertThrows(CsvValidationException.class, () -> parser.parse(in));
    }

    @Test
    void givenHeaderOnly_whenParse_thenReturnsEmptyResult() throws Exception {
        // Given
        InputStream in = csv(
                "ProfileName,TransactionDate,TransactionAmount,TransactionNarrative,TransactionDescription,TransactionID,TransactionType,WalletReference"
        );

        // When
        var result = parser.parse(in);

        // Then
        assertNotNull(result);
        assertTrue(result.validRecords().isEmpty());
        assertTrue(result.invalidRecords().isEmpty());
    }


    @Test
    void givenMixedValidAndInvalidRows_whenParse_thenSplitsIntoValidAndInvalidLists() throws Exception {
        // Given
        InputStream in = csv(
                "ProfileName,TransactionDate,TransactionAmount,TransactionNarrative,TransactionDescription,TransactionID,TransactionType,WalletReference",
                "P1,2024-01-02 00:00:00,10.00,N1,D1,123456789012345,0,W1",
                "P2,not-a-date,xx,N2,D2,not_digits,3,''",
                "P3,2024-02-03 23:59:59,999.99,N3,D3,1234567890123456,1,W3"
        );

        // When
        CsvParseResult result = parser.parse(in);

        // Then
        assertEquals(2, result.validRecords().size());
        assertEquals(1, result.invalidRecords().size());

        ReconRecord first = result.validRecords().get(0);
        assertEquals(2, first.sourceIndex());
        ReconRecord third = result.validRecords().get(1);
        assertEquals(4, third.sourceIndex());

        InvalidRecord bad = result.invalidRecords().getFirst();
        assertEquals(3, bad.sourceIndex());
        assertFalse(bad.errors().isEmpty());
    }
}
