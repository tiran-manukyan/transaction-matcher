package com.tir.backend.service;

import com.tir.backend.model.CsvParseResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReconcileServiceTest {

    @Mock
    private CommonsCsvParser csvParser;

    @Spy
    private Reconciler reconciler;

    private ReconcileService service;

    private InputStream file1;
    private InputStream file2;

    @BeforeEach
    void setUp() {
        service = new ReconcileService(csvParser, reconciler);
        file1 = new ByteArrayInputStream(new byte[0]);
        file2 = new ByteArrayInputStream(new byte[0]);
    }

    @Test
    void givenTwoInputs_whenReconcile_thenParserInvokedTwiceInOrder_andNoExtraCalls() throws Exception {
        // Given
        CsvParseResult empty = new CsvParseResult(List.of(), List.of());
        when(csvParser.parse(any(InputStream.class))).thenReturn(empty, empty);

        // When
        var response = service.reconcile(file1, file2);

        // Then
        assertNotNull(response);
        InOrder inOrder = inOrder(csvParser);
        inOrder.verify(csvParser).parse(file1);
        inOrder.verify(csvParser).parse(file2);
        verifyNoMoreInteractions(csvParser);
    }

    @Test
    void whenFirstParseThrows_thenSecondParseNotInvoked_andExceptionPropagates() throws Exception {
        // Given
        when(csvParser.parse(file1)).thenThrow(new RuntimeException("boom"));

        // When / Then
        assertThrows(RuntimeException.class, () -> service.reconcile(file1, file2));
        verify(csvParser).parse(file1);
        verify(csvParser, never()).parse(file2);
        verifyNoMoreInteractions(csvParser);
    }

    @Test
    void whenSecondParseThrows_thenFirstParseInvokedOnce_andExceptionPropagates() throws Exception {
        // Given
        CsvParseResult empty = new CsvParseResult(List.of(), List.of());
        when(csvParser.parse(file1)).thenReturn(empty);
        when(csvParser.parse(file2)).thenThrow(new RuntimeException("boom-2"));

        // When / Then
        assertThrows(RuntimeException.class, () -> service.reconcile(file1, file2));
        InOrder inOrder = inOrder(csvParser);
        inOrder.verify(csvParser).parse(file1);
        inOrder.verify(csvParser).parse(file2);
        verifyNoMoreInteractions(csvParser);
    }
}
