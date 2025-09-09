package com.tir.backend.model;

import java.util.List;


public record ReconcileResult(Unit first, Unit second) {

    public record Unit(int perfectCount,
                       List<CloseMatch> closeMatches,
                       List<ReconRecord> unmatched) {
    }
}
