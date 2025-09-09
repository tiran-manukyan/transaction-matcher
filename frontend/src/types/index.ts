export type Txn = {
    transactionId: string;
    transactionDate: string;
    amount: number;
    type: 0 | 1;
    walletReference: string;
    sourceIndex: number;
    profileName: string;
    transactionDescription: string;
    transactionNarrative: string;
};

export type CloseMatch = {
    first: Txn;
    second: Txn;
    matchedBy: string[];
};

export type InvalidRec = {
    sourceIndex: number;
    rawValues: string[];
    errors: { column: string; message: string }[];
};

/** View-model summary used by Dashboard */
export type ReconcileSummary = {
    total: number;
    matched: number;
    perfect: number;
    close: number;
    unmatched: number;
    invalid: number;
};

/** View-model the app uses everywhere */
export type ReconcilePayload = {
    file1Summary: ReconcileSummary;
    file2Summary: ReconcileSummary;
    /** Close matches to show when clicking File 1 tile */
    file1CloseMatches: CloseMatch[];
    /** Close matches to show when clicking File 2 tile */
    file2CloseMatches: CloseMatch[];
    file1Unmatched: Txn[];
    file2Unmatched: Txn[];
    file1Invalid: InvalidRec[];
    file2Invalid: InvalidRec[];
};
