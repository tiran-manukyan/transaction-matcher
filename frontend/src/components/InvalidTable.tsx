import * as React from "react";
import {useState, useCallback, useEffect, useMemo} from "react";
import type {InvalidRec} from "@/types";
import {Card} from "./common/Card";
import {Header} from "./common/Header";

const IDX_PROFILE = 0;
const IDX_DATE = 1;
const IDX_AMT = 2;
const IDX_NARR = 3;
const IDX_DESC = 4;
const IDX_ID = 5;
const IDX_TYPE = 6;
const IDX_WALLET = 7;

const FIELDS: { label: string; idx: number; mono?: boolean }[] = [
    {label: "Transaction ID", idx: IDX_ID, mono: true},
    {label: "Date", idx: IDX_DATE},
    {label: "Amount", idx: IDX_AMT, mono: true},
    {label: "Type", idx: IDX_TYPE},
    {label: "Wallet Reference", idx: IDX_WALLET, mono: true},
    {label: "Profile Name", idx: IDX_PROFILE},
    {label: "Narrative", idx: IDX_NARR},
    {label: "Description", idx: IDX_DESC},
];

// Map display label → error column name from backend
const LABEL_TO_COL: Record<string, string> = {
    "Transaction ID": "TransactionID",
    "Date": "TransactionDate",
    "Amount": "TransactionAmount",
    "Type": "TransactionType",
    "Wallet Reference": "WalletReference",
    "Profile Name": "ProfileName",
    "Narrative": "TransactionNarrative",
    "Description": "TransactionDescription",
};

function errFor(rec: InvalidRec, label: string): string | null {
    const col = LABEL_TO_COL[label];
    return rec.errors.find((e) => e.column === col)?.message ?? null;
}

const Modal: React.FC<{
    rec: InvalidRec;
    index: number;
    total: number;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
}> = ({rec, index, total, onClose, onPrev, onNext}) => {
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        }

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose, onPrev, onNext]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{background: "rgba(15,23,42,0.55)", backdropFilter: "blur(4px)"}}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
                style={{animation: "modalIn 0.18s cubic-bezier(.4,0,.2,1)"}}
            >
                {/* header */}
                <div
                    className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white rounded-t-2xl">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Invalid Record</h2>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Row <span className="font-semibold text-gray-600">#{rec.sourceIndex}</span>
                            {" · "}
                            <span className="text-rose-500 font-medium">
                                {rec.errors.length} error{rec.errors.length !== 1 ? "s" : ""}
                            </span>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <button
                                onClick={onPrev}
                                disabled={index === 0}
                                className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Previous (←)"
                            >
                                <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                                    <path d="M12.5 15.5l-5-5 5-5" stroke="currentColor" strokeWidth="2"
                                          strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                            <span className="text-sm text-gray-500 tabular-nums px-1">{index + 1} / {total}</span>
                            <button
                                onClick={onNext}
                                disabled={index === total - 1}
                                className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Next (→)"
                            >
                                <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                                    <path d="M7.5 4.5l5 5-5 5" stroke="currentColor" strokeWidth="2"
                                          strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                            title="Close (Esc)"
                        >
                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2"
                                      strokeLinecap="round"/>
                            </svg>
                        </button>
                    </div>
                </div>

                {/* fields */}
                <div className="px-6 py-5 space-y-3">
                    {FIELDS.map(({label, idx, mono}) => {
                        const err = errFor(rec, label);
                        const val = rec.rawValues[idx] ?? "";
                        return (
                            <div
                                key={label}
                                className={`rounded-xl px-3 py-2.5 ${err ? "bg-rose-50 border border-rose-200" : "bg-gray-50"}`}
                            >
                                <div className="flex items-center justify-between gap-2 mb-0.5">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                                        {label}
                                    </span>
                                    {err && (
                                        <span
                                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                                            <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                                                <circle cx="6" cy="6" r="6" className="text-rose-500"
                                                        fill="currentColor" opacity="0.15"/>
                                                <path d="M6 3.5v3M6 8.5v.5" stroke="#e11d48" strokeWidth="1.5"
                                                      strokeLinecap="round"/>
                                            </svg>
                                            {err}
                                        </span>
                                    )}
                                </div>
                                <div
                                    className={`text-sm font-medium break-all ${err ? "text-rose-800" : "text-gray-800"} ${mono ? "font-mono" : ""}`}>
                                    {val || <span className="text-gray-300 italic">empty</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-400 text-center">
                    Double-click a row to inspect · ← → to navigate · Esc to close
                </div>
            </div>

            <style>{`
                @keyframes modalIn {
                    from { opacity: 0; transform: translateY(12px) scale(0.98); }
                    to   { opacity: 1; transform: translateY(0)    scale(1);    }
                }
            `}</style>
        </div>
    );
};

const InvalidRow: React.FC<{
    rec: InvalidRec;
    index: number;
    onOpen: () => void;
}> = ({rec, index, onOpen}) => {
    const errorCols = rec.errors.map((e) => e.column).join(", ");
    const id = rec.rawValues[IDX_ID] || "—";
    const date = rec.rawValues[IDX_DATE] || "—";
    const narr = rec.rawValues[IDX_NARR] || rec.rawValues[IDX_DESC] || "—";

    return (
        <div
            onDoubleClick={onOpen}
            className="group relative flex gap-4 px-5 py-4 rounded-xl border border-gray-100 bg-white hover:border-rose-200 hover:shadow-md transition-all cursor-pointer select-none"
            title="Double-click to inspect"
        >
            {/* index badge */}
            <div
                className="flex-shrink-0 w-8 h-8 rounded-full bg-rose-50 group-hover:bg-rose-100 flex items-center justify-center text-xs font-semibold text-rose-400 group-hover:text-rose-600 transition-colors mt-0.5">
                {index + 1}
            </div>

            <div className="flex-1 min-w-0 grid grid-cols-2 gap-x-6 gap-y-0.5">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 font-mono truncate">{id}</p>
                    <p className="text-xs text-gray-500 truncate">{date}</p>
                </div>
                <div className="min-w-0">
                    <p className="text-xs text-gray-500 truncate">Row #{rec.sourceIndex}</p>
                    <p className="text-xs text-gray-400 truncate">{narr}</p>
                </div>
                {/* error summary */}
                <p className="col-span-2 text-xs text-rose-500 font-medium truncate mt-0.5">
                    {rec.errors.length} error{rec.errors.length !== 1 ? "s" : ""}: {errorCols}
                </p>
            </div>

            {/* error count badge */}
            <div className="flex-shrink-0 flex items-start">
                <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                    {rec.errors.length} error{rec.errors.length !== 1 ? "s" : ""}
                </span>
            </div>

            {/* hover hint */}
            <div
                className="absolute right-4 bottom-3 text-[10px] text-gray-300 group-hover:text-rose-400 transition-colors font-medium opacity-0 group-hover:opacity-100">
                double-click to expand ↗
            </div>
        </div>
    );
};

export const InvalidTable: React.FC<{
    title: string;
    rows: InvalidRec[];
}> = ({title, rows}) => {
    const safeRows = Array.isArray(rows) ? rows : [];
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return safeRows;
        return safeRows.filter((r) =>
            [...r.rawValues, ...r.errors.map((e) => e.column + e.message)]
                .join(" ")
                .toLowerCase()
                .includes(term)
        );
    }, [safeRows, search]);

    const openModal = useCallback((i: number) => setActiveIndex(i), []);
    const closeModal = useCallback(() => setActiveIndex(null), []);
    const goPrev = useCallback(() => setActiveIndex((i) => (i !== null && i > 0 ? i - 1 : i)), []);
    const goNext = useCallback(() => setActiveIndex((i) => (i !== null && i < filtered.length - 1 ? i + 1 : i)), [filtered.length]);

    return (
        <>
            <Card title={<Header heading="Invalid records" subtitle={title}
                                 helperText="Double-click any row to inspect field errors."/>}>
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by ID, error, value…"
                    className="mb-4 px-4 py-2.5 border rounded-xl w-full md:w-[28rem] text-base focus:ring focus:ring-sky-200 focus:border-sky-400"
                />

                {filtered.length === 0 ? (
                    <div className="text-center text-gray-400 py-12 text-sm">No invalid records to display</div>
                ) : (
                    <div className="space-y-2">
                        {filtered.map((rec, i) => (
                            <InvalidRow
                                key={rec.sourceIndex}
                                rec={rec}
                                index={i}
                                onOpen={() => openModal(i)}
                            />
                        ))}
                    </div>
                )}
            </Card>

            {activeIndex !== null && filtered[activeIndex] && (
                <Modal
                    rec={filtered[activeIndex]}
                    index={activeIndex}
                    total={filtered.length}
                    onClose={closeModal}
                    onPrev={goPrev}
                    onNext={goNext}
                />
            )}
        </>
    );
};
