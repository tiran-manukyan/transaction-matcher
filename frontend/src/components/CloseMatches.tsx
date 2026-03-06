import * as React from "react";
import {useState, useCallback, useEffect} from "react";
import type {CloseMatch, Txn} from "@/types";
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

const MATCH_FIELD_MAP: Record<string, keyof Txn> = {
    "TransactionID": "transactionId",
    "TransactionDate": "transactionDate",
    "TransactionType": "type",
    "WalletReference": "walletReference",
};

function formatValue(key: keyof Txn, val: unknown): string {
    if (val === null || val === undefined || val === "") return "—";
    if (key === "amount") return fmtAmt(val as number);
    return String(val);
}

function valuesEqual(key: keyof Txn, a: Txn, b: Txn): boolean {
    const av = a[key];
    const bv = b[key];
    if (av === null || av === undefined || bv === null || bv === undefined) return false;
    // amounts: compare as numbers to handle 3000 === 3000.00
    if (key === "amount") return Number(av) === Number(bv);
    return String(av).trim().toLowerCase() === String(bv).trim().toLowerCase();
}

type FieldState = "matched" | "equal" | "different";

function fieldState(key: keyof Txn, matchedKeys: Set<keyof Txn>, match: CloseMatch): FieldState {
    if (matchedKeys.has(key)) return "matched";
    if (valuesEqual(key, match.first, match.second)) return "equal";
    return "different";
}

const STATE_STYLES: Record<FieldState, { tile: string; label: string; value: string }> = {
    matched: {tile: "bg-emerald-50 border border-emerald-200", label: "text-emerald-600", value: "text-emerald-900"},
    equal: {tile: "bg-sky-50 border border-sky-200", label: "text-sky-500", value: "text-sky-900"},
    different: {tile: "bg-gray-50", label: "text-gray-400", value: "text-gray-700"},
};

const StateBadge: React.FC<{ state: FieldState }> = ({state}) => {
    if (state === "different") return null;
    if (state === "matched") return (
        <span className="inline-flex items-center gap-0.5 text-emerald-600 text-[10px] font-bold">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                      strokeLinejoin="round"/>
            </svg>
            matched
        </span>
    );
    return (
        <span className="inline-flex items-center gap-0.5 text-sky-500 text-[10px] font-bold">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 6h8M6 2l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                      strokeLinejoin="round"/>
            </svg>
            equal
        </span>
    );
};

const Modal: React.FC<{
    match: CloseMatch;
    index: number;
    total: number;
    leftTitle: string;
    rightTitle: string;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
}> = ({match, index, total, leftTitle, rightTitle, onClose, onPrev, onNext}) => {
    const matchedKeys = new Set(
        (match.matchedBy ?? []).map((f) => MATCH_FIELD_MAP[f]).filter(Boolean) as (keyof Txn)[]
    );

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
                className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
                style={{animation: "modalIn 0.18s cubic-bezier(.4,0,.2,1)"}}
            >
                {/* header */}
                <div
                    className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white rounded-t-2xl">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Close Match Detail</h2>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Matched by: <span
                            className="text-sky-600 font-medium">{match.matchedBy?.join(", ") || "—"}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* legend */}
                        <div className="hidden sm:flex items-center gap-3 mr-2">
                            {(["matched", "equal", "different"] as FieldState[]).map((s) => (
                                <span key={s}
                                      className="flex items-center gap-1.5 text-[11px] text-gray-500 capitalize">
                                    <span className={`w-2.5 h-2.5 rounded-sm border ${
                                        s === "matched" ? "bg-emerald-100 border-emerald-300" :
                                            s === "equal" ? "bg-sky-100 border-sky-300" :
                                                "bg-gray-100 border-gray-300"
                                    }`}/>
                                    {s}
                                </span>
                            ))}
                        </div>
                        <div className="flex items-center gap-1">
                            <button onClick={onPrev} disabled={index === 0}
                                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    title="Previous (←)">
                                <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                                    <path d="M12.5 15.5l-5-5 5-5" stroke="currentColor" strokeWidth="2"
                                          strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                            <span className="text-sm text-gray-500 tabular-nums px-1">{index + 1} / {total}</span>
                            <button onClick={onNext} disabled={index === total - 1}
                                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                    title="Next (→)">
                                <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                                    <path d="M7.5 4.5l5 5-5 5" stroke="currentColor" strokeWidth="2"
                                          strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                        <button onClick={onClose}
                                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
                                title="Close (Esc)">
                            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2"
                                      strokeLinecap="round"/>
                            </svg>
                        </button>
                    </div>
                </div>

                {/* body — two columns */}
                <div className="grid grid-cols-2 divide-x divide-gray-100">
                    {([
                        {rec: match.first, title: leftTitle},
                        {rec: match.second, title: rightTitle},
                    ] as { rec: Txn; title: string }[]).map(({rec, title}, side) => (
                        <div key={side} className="px-6 py-5 space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 truncate">{title}</p>
                            {FIELD_LABELS.map(({key, label}) => {
                                const state = fieldState(key, matchedKeys, match);
                                const s = STATE_STYLES[state];
                                return (
                                    <div key={key} className={`rounded-xl px-3 py-2.5 transition-colors ${s.tile}`}>
                                        <div
                                            className={`text-[11px] font-semibold uppercase tracking-wider mb-0.5 flex items-center gap-1.5 ${s.label}`}>
                                            {label}
                                            <StateBadge state={state}/>
                                        </div>
                                        <div
                                            className={`text-sm font-medium break-all ${s.value} ${key === "transactionId" || key === "walletReference" ? "font-mono" : ""}`}>
                                            {formatValue(key, rec[key])}
                                        </div>
                                    </div>
                                );
                            })}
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

const MatchRow: React.FC<{
    match: CloseMatch;
    index: number;
    onOpen: () => void;
}> = ({match, index, onOpen}) => {
    const {first: L, second: R, matchedBy = []} = match;

    return (
        <div
            onDoubleClick={onOpen}
            className="group relative flex gap-4 px-5 py-4 rounded-xl border border-gray-100 bg-white hover:border-sky-200 hover:shadow-md transition-all cursor-pointer select-none"
            title="Double-click to inspect"
        >
            {/* index badge */}
            <div
                className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 group-hover:bg-sky-100 flex items-center justify-center text-xs font-semibold text-gray-500 group-hover:text-sky-600 transition-colors mt-0.5">
                {index + 1}
            </div>

            <div className="flex-1 min-w-0 grid grid-cols-2 gap-4">
                {/* left */}
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 font-mono truncate">{L.transactionId}</p>
                    <p className="text-xs text-gray-500 truncate">{L.transactionDate} · {fmtAmt(L.amount)}</p>
                    <p className="text-xs text-gray-400 truncate">{L.transactionNarrative || L.transactionDescription || "—"}</p>
                </div>
                {/* right */}
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 font-mono truncate">{R.transactionId}</p>
                    <p className="text-xs text-gray-500 truncate">{R.transactionDate} · {fmtAmt(R.amount)}</p>
                    <p className="text-xs text-gray-400 truncate">{R.transactionNarrative || R.transactionDescription || "—"}</p>
                </div>
            </div>

            {/* matched-by badges */}
            <div className="flex-shrink-0 flex flex-wrap gap-1 items-start justify-end max-w-[180px]">
                {matchedBy.map((f) => (
                    <span key={f}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                        {f}
                    </span>
                ))}
            </div>

            {/* hover hint */}
            <div
                className="absolute right-4 bottom-3 text-[10px] text-gray-300 group-hover:text-sky-400 transition-colors font-medium opacity-0 group-hover:opacity-100">
                double-click to expand ↗
            </div>
        </div>
    );
};

export const CloseMatches: React.FC<{
    rows?: CloseMatch[];
    leftTitle?: string;
    rightTitle?: string;
}> = ({rows = [], leftTitle = "File 1", rightTitle = "File 2"}) => {
    const safeRows = Array.isArray(rows) ? rows : [];
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [search, setSearch] = useState("");

    const filtered = React.useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return safeRows;
        return safeRows.filter((r) =>
            [r.first, r.second].some((t) =>
                (t.transactionId + t.walletReference + t.transactionNarrative + t.transactionDescription + t.profileName)
                    .toLowerCase()
                    .includes(term)
            )
        );
    }, [safeRows, search]);

    const openModal = useCallback((i: number) => setActiveIndex(i), []);
    const closeModal = useCallback(() => setActiveIndex(null), []);

    const goPrev = useCallback(() =>
        setActiveIndex((i) => (i !== null && i > 0 ? i - 1 : i)), []);
    const goNext = useCallback(() =>
        setActiveIndex((i) => (i !== null && i < filtered.length - 1 ? i + 1 : i)), [filtered.length]);

    return (
        <>
            <Card
                title={
                    <Header
                        heading="Close matches"
                        helperText="Double-click any row to inspect both records side by side."
                    />
                }
            >
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by ID, narrative, wallet…"
                    className="mb-4 px-4 py-2.5 border rounded-xl w-full md:w-[28rem] text-base focus:ring focus:ring-sky-200 focus:border-sky-400"
                />

                {filtered.length === 0 ? (
                    <div className="text-center text-gray-400 py-12 text-sm">No close matches to display</div>
                ) : (
                    <div className="space-y-2">
                        {/* column headers — shown once */}
                        <div className="flex gap-4 px-5 pb-1">
                            <div className="flex-shrink-0 w-8"/>
                            <div className="flex-1 min-w-0 grid grid-cols-2 gap-4">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 truncate">{leftTitle}</p>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 truncate">{rightTitle}</p>
                            </div>
                            <div className="flex-shrink-0 max-w-[180px]"/>
                        </div>
                        {filtered.map((row, i) => (
                            <MatchRow
                                key={`${row.first.transactionId}-${row.first.sourceIndex}-${i}`}
                                match={row}
                                index={i}
                                onOpen={() => openModal(i)}
                            />
                        ))}
                    </div>
                )}
            </Card>

            {activeIndex !== null && filtered[activeIndex] && (
                <Modal
                    match={filtered[activeIndex]}
                    index={activeIndex}
                    total={filtered.length}
                    leftTitle={leftTitle}
                    rightTitle={rightTitle}
                    onClose={closeModal}
                    onPrev={goPrev}
                    onNext={goNext}
                />
            )}
        </>
    );
};
