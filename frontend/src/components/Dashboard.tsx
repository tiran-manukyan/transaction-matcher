// src/components/Dashboard.tsx
import * as React from "react";
import { Card } from "./common/Card";
import { Stat } from "./common/Stat";
import { StatLink } from "./common/StatLink";

type Summary = {
    total: number;
    matched: number;
    perfect: number;
    close: number;
    unmatched: number;
    invalid: number;
};

const ZERO: Summary = {
    total: 0,
    matched: 0,
    perfect: 0,
    close: 0,
    unmatched: 0,
    invalid: 0,
};

type BackendLike = {
    file1?: Summary;                     // mapped shape (my hook)
    file2?: Summary;
    file1Summary?: { total: number; matched: number; perfect: number }; // backend shape
    file2Summary?: { total: number; matched: number; perfect: number };
    file1CloseMatches?: any[];
    file2CloseMatches?: any[];
    file1Unmatched?: any[];
    file2Unmatched?: any[];
    file1Invalid?: any[];
    file2Invalid?: any[];
};

function coerceSummary(data?: BackendLike, which: 1 | 2): Summary {
    if (!data) return ZERO;

    // If mapped shape exists, use it
    const mapped = which === 1 ? (data.file1 as Summary | undefined) : (data.file2 as Summary | undefined);
    if (mapped) return mapped;

    // Otherwise derive from backend payload directly
    const sum = which === 1 ? data.file1Summary : data.file2Summary;
    const close = (which === 1 ? data.file1CloseMatches : data.file2CloseMatches) ?? [];
    const unm   = (which === 1 ? data.file1Unmatched     : data.file2Unmatched)     ?? [];
    const inv   = (which === 1 ? data.file1Invalid       : data.file2Invalid)       ?? [];

    if (!sum) return ZERO;

    return {
        total: sum.total,
        matched: sum.matched,
        perfect: sum.perfect,
        close: close.length,
        unmatched: unm.length,
        invalid: inv.length,
    };
}

type Tab =
    | "unmatched1"
    | "unmatched2"
    | "close1"
    | "close2"
    | "invalid1"
    | "invalid2";

export const Dashboard: React.FC<{
    data?: BackendLike; // accepts either raw backend or mapped
    file1Name: string | null;
    file2Name: string | null;
    goTo: (t: Tab) => void;
    // NEW: highlight which stat is active
    activeTab: Tab | null;
}> = ({ data, file1Name, file2Name, goTo, activeTab }) => {
    const F1 = coerceSummary(data, 1);
    const F2 = coerceSummary(data, 2);

    const wrap = (isActive: boolean, node: React.ReactNode) => (
        <div className={isActive ? "ring-2 ring-sky-400 rounded-xl" : ""}>{node}</div>
    );

    const Row: React.FC<{
        title: string;
        s: Summary;
        onUnmatched: () => void;
        onInvalid: () => void;
        onClose: () => void;
        activeClose: boolean;
        activeUnmatched: boolean;
        activeInvalid: boolean;
    }> = ({ title, s, onUnmatched, onInvalid, onClose, activeClose, activeUnmatched, activeInvalid }) => (
        <Card title={title}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                {/* order: total, matched, perfect, close, unmatched, invalid */}
                <Stat label="Total" value={s.total} />
                <Stat label="Matched" value={s.matched} />
                <Stat label="Perfect" value={s.perfect} tone="success" />
                {wrap(
                    activeClose,
                    <StatLink label="Close" value={s.close} tone="info" onClick={onClose} />
                )}
                {wrap(
                    activeUnmatched,
                    <StatLink label="Unmatched" value={s.unmatched} tone="danger" onClick={onUnmatched} />
                )}
                {wrap(
                    activeInvalid,
                    <StatLink label="Invalid" value={s.invalid} tone="warning" onClick={onInvalid} />
                )}
            </div>
        </Card>
    );

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <Row
                title={`File 1 — ${file1Name || "file1.csv"}`}
                s={F1}
                onUnmatched={() => goTo("unmatched1")}
                onInvalid={() => goTo("invalid1")}
                onClose={() => goTo("close1")}
                activeClose={activeTab === "close1"}
                activeUnmatched={activeTab === "unmatched1"}
                activeInvalid={activeTab === "invalid1"}
            />
            <Row
                title={`File 2 — ${file2Name || "file2.csv"}`}
                s={F2}
                onUnmatched={() => goTo("unmatched2")}
                onInvalid={() => goTo("invalid2")}
                onClose={() => goTo("close2")}
                activeClose={activeTab === "close2"}
                activeUnmatched={activeTab === "unmatched2"}
                activeInvalid={activeTab === "invalid2"}
            />
        </div>
    );
};
