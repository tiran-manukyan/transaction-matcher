package com.tir.backend.service;

import com.tir.backend.exception.CsvValidationException;
import com.tir.backend.model.CsvHeader;
import com.tir.backend.model.CsvParseResult;
import com.tir.backend.model.InvalidRecord;
import com.tir.backend.model.ReconRecord;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.Iterator;
import java.util.List;
import java.util.regex.Pattern;

import static com.tir.backend.model.CsvHeader.TRANSACTION_AMOUNT;
import static com.tir.backend.model.CsvHeader.TRANSACTION_DATE;
import static com.tir.backend.model.CsvHeader.TRANSACTION_ID;
import static com.tir.backend.model.CsvHeader.TRANSACTION_TYPE;
import static com.tir.backend.model.CsvHeader.WALLET_REFERENCE;

/**
 * CSV → CsvParseResult:
 * - validRecords: parsed & validated ReconRecord
 * - invalidRecords: rows with one or more FieldError (column + message)
 * <p>
 * Strict validation (no tolerance):
 * - TransactionID: 15–20 digits
 * - TransactionDate: yyyy-MM-dd HH:mm:ss (UTC)
 * - TransactionAmount: BigDecimal
 * - TransactionType: '0' or '1'
 */
@Component
public class CommonsCsvParser {

    private static final Pattern TXN_ID_PATTERN = Pattern.compile("\\d{15,20}");

    private static final DateTimeFormatter TRANSACTION_DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private static final CSVFormat BASE_CSV_FORMAT = CSVFormat.DEFAULT.builder()
            .setTrim(true)
            .setIgnoreEmptyLines(true)
            .build();

    public CsvParseResult parse(InputStream in) throws Exception {
        final List<ReconRecord> validRecords = new ArrayList<>();
        final List<InvalidRecord> invalidRecords = new ArrayList<>();

        try (BufferedReader br = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
             CSVParser parser = BASE_CSV_FORMAT.parse(br)) {

            final Iterator<CSVRecord> it = parser.iterator();
            if (!it.hasNext()) {
                throw new CsvValidationException("Empty CSV file.");
            }

            CSVRecord header = it.next();
            EnumMap<CsvHeader, Integer> indexMap = CsvHeader.resolveIndexes(header);

            int profileNameIndex = indexMap.get(CsvHeader.PROFILE_NAME);
            int transactionDateIndex = indexMap.get(CsvHeader.TRANSACTION_DATE);
            int transactionAmountIndex = indexMap.get(CsvHeader.TRANSACTION_AMOUNT);
            int transactionNarrativeIndex = indexMap.get(CsvHeader.TRANSACTION_NARRATIVE);
            int transactionDescriptionIndex = indexMap.get(CsvHeader.TRANSACTION_DESCRIPTION);
            int transactionIdIndex = indexMap.get(CsvHeader.TRANSACTION_ID);
            int transactionTypeIndex = indexMap.get(CsvHeader.TRANSACTION_TYPE);
            int walletReferenceIndex = indexMap.get(CsvHeader.WALLET_REFERENCE);

            int sourceIndex = 1;
            while (it.hasNext()) {
                sourceIndex++;
                final CSVRecord row = it.next();

                final String sId = valueAt(row, transactionIdIndex);
                final String sDate = valueAt(row, transactionDateIndex);
                final String sAmt = valueAt(row, transactionAmountIndex);
                final String sType = valueAt(row, transactionTypeIndex);
                final String sWref = valueAt(row, walletReferenceIndex);
                final String profileName = valueAt(row, profileNameIndex);
                final String transactionNarrative = valueAt(row, transactionNarrativeIndex);
                final String transactionDescription = valueAt(row, transactionDescriptionIndex);

                final List<InvalidRecord.FieldError> errors = new ArrayList<>();

                final String id = validateTransactionId(sId, errors);
                final Instant transactionDate = validateTransactionDate(sDate, errors);
                final BigDecimal amount = validateAmount(sAmt, errors);
                final Integer type = validateType(sType, errors);
                final String walletReference = validateWalletReference(sWref, errors);

                if (!errors.isEmpty()) {
                    invalidRecords.add(new InvalidRecord(sourceIndex, row.toList(), errors));
                    continue;
                }

                validRecords.add(
                        ReconRecord.builder()
                                .transactionId(id)
                                .transactionDate(transactionDate)
                                .amount(amount)
                                .type(type)
                                .walletReference(walletReference)
                                .profileName(profileName)
                                .transactionDescription(transactionDescription)
                                .transactionNarrative(transactionNarrative)
                                .sourceIndex(sourceIndex)
                                .build()
                );
            }
        }

        return new CsvParseResult(validRecords, invalidRecords);
    }

    private static String validateTransactionId(String raw, List<InvalidRecord.FieldError> errors) {
        if (TXN_ID_PATTERN.matcher(raw).matches()) {
            return raw;
        }

        errors.add(new InvalidRecord.FieldError(TRANSACTION_ID.displayName(), "Must contain only digits (15–20 allowed)"));
        return null;
    }

    private static Instant validateTransactionDate(String raw, List<InvalidRecord.FieldError> errors) {
        try {
            LocalDateTime ldt = LocalDateTime.parse(raw, TRANSACTION_DATE_FORMATTER);
            return ldt.atZone(ZoneOffset.UTC).toInstant();
        } catch (DateTimeParseException ex) {
            errors.add(new InvalidRecord.FieldError(TRANSACTION_DATE.displayName(), "Expected yyyy-MM-dd HH:mm:ss"));
            return null;
        }
    }

    private static BigDecimal validateAmount(String raw, List<InvalidRecord.FieldError> errors) {
        try {
            return new BigDecimal(raw);
        } catch (NumberFormatException ex) {
            errors.add(new InvalidRecord.FieldError(TRANSACTION_AMOUNT.displayName(), "Amount must be a number"));
            return null;
        }
    }

    private static Integer validateType(String raw, List<InvalidRecord.FieldError> errors) {
        if (raw.length() == 1) {
            switch (raw.charAt(0)) {
                case '0':
                    return 0;
                case '1':
                    return 1;
            }
        }

        errors.add(new InvalidRecord.FieldError(TRANSACTION_TYPE.displayName(), "Must be '0' or '1'"));
        return null;
    }

    private static String validateWalletReference(String raw, List<InvalidRecord.FieldError> errors) {
        if (!raw.isBlank()) {
            return raw;
        }

        errors.add(new InvalidRecord.FieldError(WALLET_REFERENCE.displayName(), "Must be not blank"));
        return null;
    }

    private static String valueAt(CSVRecord row, int idx) {
        if (row == null || idx < 0 || row.size() <= idx) {
            return "";
        }

        final String v = row.get(idx);
        return v == null ? "" : v;
    }
}
