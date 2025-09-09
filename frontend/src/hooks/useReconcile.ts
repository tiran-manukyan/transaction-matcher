// src/hooks/useReconcile.ts
import {useCallback, useRef, useState} from "react";
import type {CloseMatch, ReconcilePayload, Txn} from "@/types";
import {reconcileFiles} from "@/requests/reconcile";

// helper: epoch (ms) -> "yyyy-MM-dd HH:mm:ss" UTC
function tsToUtc(ms: number): string {
    const d = new Date(ms);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    const ss = String(d.getUTCSeconds()).padStart(2, "0");
    return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
}

function mapTxn(x: any): Txn {
    return {
        transactionId: x.transactionId,
        transactionDate: tsToUtc(x.transactionDate),
        amount: x.amount,
        type: x.type,
        walletReference: x.walletReference ?? "",
        sourceIndex: x.sourceIndex,
        profileName: x.profileName ?? "",
        transactionDescription: x.transactionDescription ?? "",
        transactionNarrative: x.transactionNarrative ?? "",
    };
}

function mapCloseMatch(c: any): CloseMatch {
    return {
        first: mapTxn(c.first),
        second: mapTxn(c.second),
        matchedBy: Array.isArray(c.matchedBy) ? c.matchedBy : [],
    };
}

/**
 * The backend now returns:
 * {
 *   file1Summary, file2Summary,
 *   file1CloseMatches, file2CloseMatches,
 *   file1Unmatched, file2Unmatched,
 *   file1Invalid, file2Invalid
 * }
 * We convert it into the view-model the UI expects.
 */
export function useReconcile() {
    const [data, setData] = useState<ReconcilePayload | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const run = useCallback(async (file1: File | null, file2: File | null) => {
        abortRef.current?.abort();
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        setLoading(true);
        setError(null);
        try {
            const raw = await reconcileFiles({file1, file2, signal: ctrl.signal});

            // compute counts from lists
            const file1Close = Array.isArray(raw.file1CloseMatches) ? raw.file1CloseMatches.length : 0;
            const file2Close = Array.isArray(raw.file2CloseMatches) ? raw.file2CloseMatches.length : 0;
            const f1Unm = Array.isArray(raw.file1Unmatched) ? raw.file1Unmatched.length : 0;
            const f2Unm = Array.isArray(raw.file2Unmatched) ? raw.file2Unmatched.length : 0;
            const f1Inv = Array.isArray(raw.file1Invalid) ? raw.file1Invalid.length : 0;
            const f2Inv = Array.isArray(raw.file2Invalid) ? raw.file2Invalid.length : 0;

            const payload: ReconcilePayload = {
                file1Summary: {
                    total: raw.file1Summary.total,
                    matched: raw.file1Summary.matched,
                    perfect: raw.file1Summary.perfect,
                    close: file1Close,
                    unmatched: f1Unm,
                    invalid: f1Inv,
                },
                file2Summary: {
                    total: raw.file2Summary.total,
                    matched: raw.file2Summary.matched,
                    perfect: raw.file2Summary.perfect,
                    close: file2Close,
                    unmatched: f2Unm,
                    invalid: f2Inv,
                },

                file1CloseMatches: (raw.file1CloseMatches ?? []).map(mapCloseMatch),
                file2CloseMatches: (raw.file2CloseMatches ?? []).map(mapCloseMatch),

                file1Unmatched: (raw.file1Unmatched ?? []).map(mapTxn),
                file2Unmatched: (raw.file2Unmatched ?? []).map(mapTxn),

                file1Invalid: raw.file1Invalid ?? [],
                file2Invalid: raw.file2Invalid ?? [],
            };

            setData(payload);
        } catch (e: any) {
            setError(e?.message ?? "Unknown error");
        } finally {
            setLoading(false);
        }
    }, []);

    return {data, loading, error, run};
}
