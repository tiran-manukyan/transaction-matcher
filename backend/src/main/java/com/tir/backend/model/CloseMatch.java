package com.tir.backend.model;

import java.util.List;

public record CloseMatch(
        ReconRecord first,
        ReconRecord second,
        List<String> matchedBy
) {}
