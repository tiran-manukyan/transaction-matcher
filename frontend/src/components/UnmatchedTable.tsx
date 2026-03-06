import * as React from "react";
import {useCallback, useEffect, useMemo, useState} from "react";
import type {Txn} from "@/types";
import {fmtAmt} from "@/utils/format";
import {Card} from "./common/Card";
import {Header} from "./common/Header";

const FIELD_LABELS: { key: keyof Txn; label: string }[] = [
    {key: "transactionId", label: "Transaction ID"},
    {key: "transactionDate", label: "Date"},
    {key: "amount", label: "Amount"},
    {key: "type", label: "Type"},
    {key: "walletReference", label: "Wallet Reference"},
    {key: "profileName", label: "Profile Name"},
    {key: "transactionNarrative", label: "Narrative"},
    {key: "transactionDescription", label: "Description"},
];

function formatValue(key: keyof Txn, val: unknown): string {
    if (val === null || val === undefined || val === "") return "—";
    if (key === "amount") return fmtAmt(val as number);
    return String(val);
}

const Modal: React.FC<{
    rec: Txn;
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
                        <h2 className="text-lg font-semibold text-gray-900">Unmatched Record</h2>
                        <p className="text-xs text-gray-400 mt-0.5 font-mono">{rec.transactionId}</p>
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
                    {FIELD_LABELS.map(({key, label}) => (
                        <div key={key} className="rounded-xl px-3 py-2.5 bg-gray-50">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-0.5">
                                {label}
                            </div>
                            <div
                                className={`text-sm font-medium text-gray-800 break-all ${key === "transactionId" || key === "walletReference" ? "font-mono" : ""}`}>
                                {formatValue(key, rec[key])}
                            </div>
                        </div>
                    ))}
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

const TxnRow: React.FC<{
    rec: Txn;
    index: number;
    onOpen: () => void;
}> = ({rec, index, onOpen}) => (
    <div
        onDoubleClick={onOpen}
        className="group relative flex gap-4 px-5 py-4 rounded-xl border border-gray-100 bg-white hover:border-rose-200 hover:shadow-md transition-all cursor-pointer select-none"
        title="Double-click to inspect"
    >
        {/* index badge */}
        <div
            className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 group-hover:bg-rose-50 flex items-center justify-center text-xs font-semibold text-gray-500 group-hover:text-rose-500 transition-colors mt-0.5">
            {index + 1}
        </div>

        <div className="flex-1 min-w-0 grid grid-cols-2 gap-x-6 gap-y-0.5">
            <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 font-mono truncate">{rec.transactionId}</p>
                <p className="text-xs text-gray-500 truncate">{rec.transactionDate}</p>
            </div>
            <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 tabular-nums truncate">{fmtAmt(rec.amount)}</p>
                <p className="text-xs text-gray-500 truncate">{rec.profileName || "—"}</p>
            </div>
            <p className="col-span-2 text-xs text-gray-400 truncate mt-0.5">
                {rec.transactionNarrative || rec.transactionDescription || "—"}
            </p>
        </div>

        <div className="flex-shrink-0 flex items-start">
            <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${rec.type === 1 ? "bg-sky-50 text-sky-700 border border-sky-200" : "bg-amber-50 text-amber-700 border border-amber-200"}`}>
                {rec.type === 1 ? "Credit" : "Debit"}
            </span>
        </div>

        {/* hover hint */}
        <div
            className="absolute right-4 bottom-3 text-[10px] text-gray-300 group-hover:text-rose-400 transition-colors font-medium opacity-0 group-hover:opacity-100">
            double-click to expand ↗
        </div>
    </div>
);

export const UnmatchedTable: React.FC<{
    rows?: Txn[];
    title?: string;
}> = ({rows = [], title}) => {
    const safeRows = Array.isArray(rows) ? rows : [];
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [search, setSearch] = useState("");

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return safeRows;
        return safeRows.filter((r) =>
            (
                r.transactionId +
                r.transactionDate +
                r.amount +
                r.transactionNarrative +
                r.transactionDescription +
                r.profileName +
                r.walletReference +
                r.sourceIndex
            )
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
            <Card title={<Header heading="Unmatched records" subtitle={title}/>}>
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search…"
                    className="mb-4 px-4 py-2.5 border rounded-xl w-full md:w-[28rem] text-base focus:ring focus:ring-sky-200 focus:border-sky-400"
                />

                {filtered.length === 0 ? (
                    <div className="text-center text-gray-400 py-12 text-sm">No unmatched records to display</div>
                ) : (
                    <div className="space-y-2">
                        {filtered.map((rec, i) => (
                            <TxnRow
                                key={`${rec.transactionId}-${rec.sourceIndex}`}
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
