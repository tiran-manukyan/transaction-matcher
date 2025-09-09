import * as React from "react";
import type { InvalidRec } from "../types";
import { Card } from "./common/Card";
import { Th } from "./common/Table";
import { createPortal } from "react-dom";
import { Header } from "./common/Header";

const IDX_PROFILE = 0;
const IDX_DATE = 1;
const IDX_AMT = 2;
const IDX_NARR = 3;
const IDX_DESC = 4;
const IDX_ID = 5;
const IDX_TYPE = 6;
const IDX_WALLET = 7;

const SHOW_DELAY_MS = 220;
const HIDE_DELAY_MS = 80;

type HeaderKey =
    | "ProfileName"
    | "TransactionDate"
    | "TransactionAmount"
    | "TransactionNarrative"
    | "TransactionDescription"
    | "TransactionID"
    | "TransactionType"
    | "WalletReference";

const HEADERS: { key: HeaderKey; label: string; width?: string; align?: "left" | "right" }[] = [
    { key: "ProfileName", label: "ProfileName" },
    { key: "TransactionDate", label: "TransactionDate", width: "w-[12rem]" },
    { key: "TransactionAmount", label: "TransactionAmount", width: "w-[8rem]", align: "right" },
    { key: "TransactionNarrative", label: "TransactionNarrative" },
    { key: "TransactionDescription", label: "TransactionDescription" },
    { key: "TransactionID", label: "TransactionID" },
    { key: "TransactionType", label: "TransactionType", width: "w-[6rem]" },
    { key: "WalletReference", label: "WalletReference" },
];

// ----- tooltip with delay (portal) -----
type TipState = { visible: boolean; x: number; y: number; text: string };

function useTooltipDelayed() {
    const [tip, setTip] = React.useState<TipState>({ visible: false, x: 0, y: 0, text: "" });
    const showTimer = React.useRef<number | null>(null);
    const hideTimer = React.useRef<number | null>(null);

    const clearShow = () => {
        if (showTimer.current) {
            window.clearTimeout(showTimer.current);
            showTimer.current = null;
        }
    };
    const clearHide = () => {
        if (hideTimer.current) {
            window.clearTimeout(hideTimer.current);
            hideTimer.current = null;
        }
    };

    const show = (e: React.MouseEvent, text: string) => {
        clearHide();
        clearShow();
        const { clientX: x, clientY: y } = e;
        showTimer.current = window.setTimeout(() => {
            setTip({ visible: true, x: x + 10, y: y + 10, text });
            showTimer.current = null;
        }, SHOW_DELAY_MS);
    };
    const move = (e: React.MouseEvent) =>
        setTip((t) => (t.visible ? { ...t, x: e.clientX + 10, y: e.clientY + 10 } : t));
    const hide = () => {
        clearShow();
        clearHide();
        hideTimer.current = window.setTimeout(() => setTip((t) => ({ ...t, visible: false })), HIDE_DELAY_MS);
    };

    React.useEffect(() => () => {
        clearShow();
        clearHide();
    }, []);

    return { tip, show, move, hide };
}

const TooltipPortal: React.FC<{ tip: TipState }> = ({ tip }) => {
    if (!tip.visible) return null;
    return createPortal(
        <div
            style={{ position: "fixed", left: tip.x, top: tip.y, zIndex: 9999 }}
            className="max-w-xs rounded-md px-3 py-2 text-xs text-white bg-rose-700 shadow-lg pointer-events-none"
        >
            {tip.text}
        </div>,
        document.body
    );
};

// --------------------------------------

function hasErr(row: InvalidRec, col: HeaderKey) {
    return row.errors.some((e) => e.column === col);
}

function errMsg(row: InvalidRec, col: HeaderKey) {
    const e = row.errors.find((x) => x.column === col);
    return e ? e.message : "";
}

const TdPlain: React.FC<React.PropsWithChildren<{ className?: string; align?: "left" | "right" }>> = ({
                                                                                                          className = "",
                                                                                                          children,
                                                                                                          align = "left",
                                                                                                      }) => (
    <td className={`px-4 py-3 align-top whitespace-nowrap ${align === "right" ? "text-right" : ""} ${className}`}>
        {children}
    </td>
);

const ErrCell: React.FC<{
    isErr: boolean;
    msg?: string;
    align?: "left" | "right";
    className?: string;
    children: React.ReactNode;
}> = ({ isErr, msg, align = "left", className = "", children }) => {
    const { tip, show, move, hide } = useTooltipDelayed();
    return (
        <td
            onMouseEnter={(e) => isErr && msg && show(e, msg)}
            onMouseMove={(e) => isErr && move(e)}
            onMouseLeave={hide}
            className={`relative px-4 py-3 align-top whitespace-nowrap ${
                align === "right" ? "text-right" : ""
            } ${isErr ? "bg-rose-50" : ""} ${className}`}
        >
            <span>{children}</span>
            {isErr && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center text-[10px] bg-rose-500 text-white rounded-full w-4 h-4">
          !
        </span>
            )}
            <TooltipPortal tip={tip} />
        </td>
    );
};

export const InvalidTable: React.FC<{ title: string; rows: InvalidRec[] }> = ({ title, rows }) => (
    <Card
        title={
            <Header
                heading="Invalid records"
                subtitle={title}
                helperText="Cells tinted red have validation errors. Hover a cell to see the reason."
            />
        }
    >
        <div className="overflow-auto border rounded-lg">
            {/* widened table */}
            <table className="min-w-[1800px] w-full text-[15px]">
                <thead className="bg-gray-100 text-gray-700">
                <tr>
                    <Th className="whitespace-nowrap w-[5rem]">Idx</Th>
                    {HEADERS.map((h) => (
                        <Th
                            key={h.key}
                            className={`whitespace-nowrap ${h.width ?? ""} ${h.align === "right" ? "text-right" : ""}`}
                        >
                            {h.label}
                        </Th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {rows.map((r) => {
                    const profErr = hasErr(r, "ProfileName");
                    const dateErr = hasErr(r, "TransactionDate");
                    const amtErr = hasErr(r, "TransactionAmount");
                    const narrErr = hasErr(r, "TransactionNarrative");
                    const descErr = hasErr(r, "TransactionDescription");
                    const idErr = hasErr(r, "TransactionID");
                    const typeErr = hasErr(r, "TransactionType");
                    const walletErr = hasErr(r, "WalletReference");

                    return (
                        <tr key={r.sourceIndex} className="odd:bg-white even:bg-gray-50">
                            <TdPlain className="text-center text-sm text-gray-600">{r.sourceIndex}</TdPlain>

                            <ErrCell isErr={profErr} msg={errMsg(r, "ProfileName")}>
                                {r.rawValues[IDX_PROFILE] ?? ""}
                            </ErrCell>

                            <ErrCell isErr={dateErr} msg={errMsg(r, "TransactionDate")}>
                                {r.rawValues[IDX_DATE] ?? ""}
                            </ErrCell>

                            <ErrCell
                                isErr={amtErr}
                                msg={errMsg(r, "TransactionAmount")}
                                align="right"
                                className="font-mono"
                            >
                                {r.rawValues[IDX_AMT] ?? ""}
                            </ErrCell>

                            <ErrCell isErr={narrErr} msg={errMsg(r, "TransactionNarrative")}>
                                {r.rawValues[IDX_NARR] ?? ""}
                            </ErrCell>

                            <ErrCell isErr={descErr} msg={errMsg(r, "TransactionDescription")}>
                                {r.rawValues[IDX_DESC] ?? ""}
                            </ErrCell>

                            <ErrCell isErr={idErr} msg={errMsg(r, "TransactionID")} className="font-mono">
                                {r.rawValues[IDX_ID] ?? ""}
                            </ErrCell>

                            <ErrCell isErr={typeErr} msg={errMsg(r, "TransactionType")}>
                                {r.rawValues[IDX_TYPE] ?? ""}
                            </ErrCell>

                            <ErrCell
                                isErr={walletErr}
                                msg={errMsg(r, "WalletReference")}
                                className="truncate max-w-[500px]"
                            >
                                {r.rawValues[IDX_WALLET] ?? ""}
                            </ErrCell>
                        </tr>
                    );
                })}
                </tbody>
            </table>
        </div>
    </Card>
);
