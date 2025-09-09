package com.tir.backend.service;

import com.tir.backend.dto.response.ReconcileResponse;
import com.tir.backend.mapper.ReconcileResponseMapper;
import com.tir.backend.model.CsvParseResult;
import com.tir.backend.model.ReconRecord;
import com.tir.backend.model.ReconcileResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReconcileService {

    private final CommonsCsvParser csvParser;
    private final Reconciler reconciler;

    public ReconcileResponse reconcile(InputStream firstFile, InputStream secondFile) throws Exception {
        CsvParseResult firstParse  = csvParser.parse(firstFile);
        CsvParseResult secondParse = csvParser.parse(secondFile);

        List<ReconRecord> firstValid  = firstParse.validRecords();
        List<ReconRecord> secondValid = secondParse.validRecords();

        ReconcileResult result = reconciler.reconcile(firstValid, secondValid);

        return ReconcileResponseMapper.toResponse(
                result,
                firstParse.invalidRecords(),
                secondParse.invalidRecords()
        );
    }
}
