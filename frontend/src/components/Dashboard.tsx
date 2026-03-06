import * as React from "react";
import {Card} from "./common/Card";

type Summary = {
    total: number;
    matched: number;
    perfect: number;
    close: number;
    unmatched: number;
    invalid: number;
};

const ZERO: Summary = {total: 0, matched: 0, perfect: 0, close: 0, unmatched: 0, invalid: 0};

type BackendLike = {
    file1?: Summary;
    file2?: Summary;
    file1Summary?: { total: number; matched: number; perfect: number };
    file2Summary?: { total: number; matched: number; perfect: number };
    file1CloseMatches?: any[];
    file2CloseMatches?: any[];
    file1Unmatched?: any[];
    file2Unmatched?: any[];
    file1Invalid?: any[];
    file2Invalid?: any[];
};

function coerceSummary(data?: BackendLike, which: 1 | 2 = 1): Summary {
    if (!data) return ZERO;
    const mapped = which === 1 ? (data.file1 as Summary | undefined) : (data.file2 as Summary | undefined);
    if (mapped) return mapped;
    const sum = which === 1 ? data.file1Summary : data.file2Summary;
    const close = (which === 1 ? data.file1CloseMatches : data.file2CloseMatches) ?? [];
    const unm = (which === 1 ? data.file1Unmatched : data.file2Unmatched) ?? [];
    const inv = (which === 1 ? data.file1Invalid : data.file2Invalid) ?? [];
    if (!sum) return ZERO;
    return {
        total: sum.total,
        matched: sum.matched,
        perfect: sum.perfect,
        close: close.length,
        unmatched: unm.length,
        invalid: inv.length
    };
}

type Tab = "unmatched1" | "unmatched2" | "close1" | "close2" | "invalid1" | "invalid2";

const MatchBar: React.FC<{ s: Summary }> = ({s}) => {
    if (s.total === 0) return null;
    const perfectPct = Math.round((s.perfect / s.total) * 100);
    const closePct = Math.round((s.close / s.total) * 100);
    const unmatchPct = Math.round((s.unmatched / s.total) * 100);
    const invalidPct = Math.round((s.invalid / s.total) * 100);

    return (
        <div className="mb-5">
            {/* bar */}
            <div className="flex h-2 rounded-full overflow-hidden bg-gray-100 gap-px">
                {perfectPct > 0 && (
                    <div className="bg-emerald-400 transition-all" style={{width: `${perfectPct}%`}}
                         title={`Perfect: ${perfectPct}%`}/>
                )}
                {closePct > 0 && (
                    <div className="bg-sky-400 transition-all" style={{width: `${closePct}%`}}
                         title={`Close: ${closePct}%`}/>
                )}
                {unmatchPct > 0 && (
                    <div className="bg-rose-300 transition-all" style={{width: `${unmatchPct}%`}}
                         title={`Unmatched: ${unmatchPct}%`}/>
                )}
                {invalidPct > 0 && (
                    <div className="bg-amber-300 transition-all" style={{width: `${invalidPct}%`}}
                         title={`Invalid: ${invalidPct}%`}/>
                )}
            </div>
            {/* legend */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                {[
                    {label: "Perfect", pct: perfectPct, color: "bg-emerald-400"},
                    {label: "Close", pct: closePct, color: "bg-sky-400"},
                    {label: "Unmatched", pct: unmatchPct, color: "bg-rose-300"},
                    {label: "Invalid", pct: invalidPct, color: "bg-amber-300"},
                ].map(({label, pct, color}) => pct > 0 ? (
                    <span key={label} className="flex items-center gap-1.5 text-[11px] text-gray-500">
                        <span className={`w-2 h-2 rounded-full ${color}`}/>
                        {label} {pct}%
                    </span>
                ) : null)}
            </div>
        </div>
    );
};

const StatTile: React.FC<{
    label: string;
    value: number;
    variant?: "plain" | "success" | "info" | "danger" | "warning";
    onClick?: () => void;
    active?: boolean;
}> = ({label, value, variant = "plain", onClick, active}) => {
    const styles: Record<string, string> = {
        plain: "bg-gray-50 border-gray-200 text-gray-900",
        success: "bg-emerald-50 border-emerald-200 text-emerald-800",
        info: "bg-sky-50 border-sky-200 text-sky-800",
        danger: "bg-rose-50 border-rose-200 text-rose-800",
        warning: "bg-amber-50 border-amber-200 text-amber-800",
    };
    const labelStyles: Record<string, string> = {
        plain: "text-gray-500",
        success: "text-emerald-600",
        info: "text-sky-600",
        danger: "text-rose-600",
        warning: "text-amber-600",
    };
    const hoverStyles: Record<string, string> = {
        plain: "",
        success: "",
        info: "hover:bg-sky-100 hover:border-sky-300",
        danger: "hover:bg-rose-100 hover:border-rose-300",
        warning: "hover:bg-amber-100 hover:border-amber-300",
    };

    const isClickable = !!onClick;
    const Tag = isClickable ? "button" : "div";

    return (
        <Tag
            {...(isClickable ? {type: "button", onClick} : {})}
            className={[
                "flex flex-col justify-center px-4 py-3 rounded-xl border transition-all",
                styles[variant],
                isClickable ? `cursor-pointer ${hoverStyles[variant]} focus:outline-none focus:ring-2 focus:ring-offset-1` : "",
                active ? "ring-2 ring-sky-400 ring-offset-1" : "",
            ].join(" ")}
        >
            <div className="text-2xl font-bold leading-tight tabular-nums">{value}</div>
            <div className={`text-xs font-semibold mt-0.5 flex items-center gap-1 ${labelStyles[variant]}`}>
                {label}
                {isClickable && (
                    <svg className="opacity-60" width="12" height="12" viewBox="0 0 20 20" fill="none">
                        <path d="M7.5 4.5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                              strokeLinejoin="round"/>
                    </svg>
                )}
            </div>
        </Tag>
    );
};

const FileCard: React.FC<{
    fileName: string;
    fileNumber: 1 | 2;
    s: Summary;
    activeTab: Tab | null;
    onClose: () => void;
    onUnmatched: () => void;
    onInvalid: () => void;
    closeTabKey: Tab;
    unmatchedTabKey: Tab;
    invalidTabKey: Tab;
}> = ({
          fileName,
          fileNumber,
          s,
          activeTab,
          onClose,
          onUnmatched,
          onInvalid,
          closeTabKey,
          unmatchedTabKey,
          invalidTabKey
      }) => {
    // Shorten long filenames
    const displayName = fileName
        ? fileName.length > 32 ? `…${fileName.slice(-28)}` : fileName
        : `file${fileNumber}.csv`;

    const matchRate = s.total > 0 ? Math.round((s.matched / s.total) * 100) : 0;

    return (
        <Card>
            {/* card header */}
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-0.5">File {fileNumber}</p>
                    <p className="text-sm font-semibold text-gray-700 truncate" title={fileName}>{displayName}</p>
                </div>
                <div className="flex-shrink-0 text-right">
                    <div className="text-2xl font-bold text-gray-900 tabular-nums leading-tight">{matchRate}%</div>
                    <div className="text-[11px] text-gray-400 font-medium">match rate</div>
                </div>
            </div>

            {/* match bar */}
            <MatchBar s={s}/>

            {/* summary stats */}
            <div className="grid grid-cols-3 gap-2 mb-2">
                <StatTile label="Total" value={s.total}/>
                <StatTile label="Matched" value={s.matched}/>
                <StatTile label="Perfect" value={s.perfect} variant="success"/>
            </div>

            {/* subtle divider */}
            <div className="border-t border-dashed border-gray-200 my-3"/>

            {/* drill-down stats */}
            <div className="grid grid-cols-3 gap-2">
                <StatTile label="Close" value={s.close} variant="info" onClick={onClose}
                          active={activeTab === closeTabKey}/>
                <StatTile label="Unmatched" value={s.unmatched} variant="danger" onClick={onUnmatched}
                          active={activeTab === unmatchedTabKey}/>
                <StatTile label="Invalid" value={s.invalid} variant="warning" onClick={onInvalid}
                          active={activeTab === invalidTabKey}/>
            </div>
        </Card>
    );
};

export const Dashboard: React.FC<{
    data?: BackendLike;
    file1Name: string | null;
    file2Name: string | null;
    goTo: (t: Tab) => void;
    activeTab: Tab | null;
}> = ({data, file1Name, file2Name, goTo, activeTab}) => {
    const F1 = coerceSummary(data, 1);
    const F2 = coerceSummary(data, 2);

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <FileCard
                fileName={file1Name ?? ""}
                fileNumber={1}
                s={F1}
                activeTab={activeTab}
                onClose={() => goTo("close1")}
                onUnmatched={() => goTo("unmatched1")}
                onInvalid={() => goTo("invalid1")}
                closeTabKey="close1"
                unmatchedTabKey="unmatched1"
                invalidTabKey="invalid1"
            />
            <FileCard
                fileName={file2Name ?? ""}
                fileNumber={2}
                s={F2}
                activeTab={activeTab}
                onClose={() => goTo("close2")}
                onUnmatched={() => goTo("unmatched2")}
                onInvalid={() => goTo("invalid2")}
                closeTabKey="close2"
                unmatchedTabKey="unmatched2"
                invalidTabKey="invalid2"
            />
        </div>
    );
};
