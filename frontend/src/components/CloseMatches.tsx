import * as React from "react";
import type { CloseMatch } from "@/types";
import { Card } from "./common/Card";
import { Th, Td } from "./common/Table";
import { fmtAmt } from "@/utils/format";
import { Header } from "./common/Header";

const hl = (on: boolean) => (on ? "bg-emerald-50" : "");
const eq = (same: boolean) => (same ? "bg-emerald-50" : "");

export const CloseMatches: React.FC<{
    rows?: CloseMatch[];
    /** Column titles to show above left/right halves (e.g., "File 1 — file1.csv") */
    leftTitle?: string;
    rightTitle?: string;
}> = ({ rows = [], leftTitle = "", rightTitle = "" }) => {
    const safeRows = Array.isArray(rows) ? rows : [];

    return (
        <Card
            title={
                <Header
                    heading="Close matches"
                    helperText="Highlighted cells show which fields matched."
                />
            }
        >
            <div className="overflow-auto border rounded-lg">
                {/* wide enough; rely on horizontal scroll, never wrap cell text */}
                <table className="min-w-[2600px] w-full text-[15px]">
                    <thead className="bg-gray-100 text-gray-700">
                    <tr>
                        <Th colSpan={9}>{leftTitle || "—"}</Th>
                        <Th colSpan={9} className="border-l-2 border-gray-200">
                            {rightTitle || "—"}
                        </Th>
                    </tr>
                    <tr>
                        {/* ORDER for each side: SourceIndex, ProfileName, TransactionDate, TransactionAmount,
                           TransactionNarrative, TransactionDescription, TransactionID, TransactionType, WalletReference */}
                        {/* left */}
                        <Th className="whitespace-nowrap">SourceIndex</Th>
                        <Th className="whitespace-nowrap">ProfileName</Th>
                        <Th className="whitespace-nowrap w-[12rem]">TransactionDate</Th>
                        <Th className="text-right whitespace-nowrap w-[8rem]">TransactionAmount</Th>
                        <Th className="whitespace-nowrap">TransactionNarrative</Th>
                        <Th className="whitespace-nowrap">TransactionDescription</Th>
                        <Th className="whitespace-nowrap">TransactionID</Th>
                        <Th className="whitespace-nowrap w-[6rem]">TransactionType</Th>
                        <Th className="whitespace-nowrap">WalletReference</Th>
                        {/* right */}
                        <Th className="border-l-2 border-gray-200 whitespace-nowrap">SourceIndex</Th>
                        <Th className="whitespace-nowrap">ProfileName</Th>
                        <Th className="whitespace-nowrap w-[12rem]">TransactionDate</Th>
                        <Th className="text-right whitespace-nowrap w-[8rem]">TransactionAmount</Th>
                        <Th className="whitespace-nowrap">TransactionNarrative</Th>
                        <Th className="whitespace-nowrap">TransactionDescription</Th>
                        <Th className="whitespace-nowrap">TransactionID</Th>
                        <Th className="whitespace-nowrap w-[6rem]">TransactionType</Th>
                        <Th className="whitespace-nowrap">WalletReference</Th>
                    </tr>
                    </thead>

                    <tbody>
                    {safeRows.map((r, i) => {
                        if (!r || !r.first || !r.second) return null;
                        const by = new Set(r.matchedBy ?? []);
                        const mID = by.has("TransactionID");
                        const mDate = by.has("TransactionDate");
                        const mAmt = by.has("TransactionAmount");
                        const mType = by.has("TransactionType");
                        const mWallet = by.has("WalletReference");

                        // Always render r.first on left and r.second on right.
                        const L = r.first;
                        const R = r.second;

                        // 3) Extra green background if these *non-compared* fields are equal
                        const sameProfile = L.profileName === R.profileName;
                        const sameNarr = L.transactionNarrative === R.transactionNarrative;
                        const sameDesc = L.transactionDescription === R.transactionDescription;

                        return (
                            <tr
                                key={`${L.transactionId}-${L.sourceIndex}-${i}`}
                                className="odd:bg-white even:bg-gray-50"
                            >
                                {/* LEFT (no wrap) */}
                                <Td className="whitespace-nowrap text-center">{L.sourceIndex}</Td>
                                <Td className={`whitespace-nowrap ${eq(sameProfile)}`}>{L.profileName}</Td>
                                <Td className={`whitespace-nowrap ${hl(mDate)}`}>{L.transactionDate}</Td>
                                <Td className={`whitespace-nowrap text-right font-mono ${hl(mAmt)}`}>
                                    {fmtAmt(L.amount)}
                                </Td>
                                <Td className={`whitespace-nowrap ${eq(sameNarr)}`}>{L.transactionNarrative}</Td>
                                <Td className={`whitespace-nowrap ${eq(sameDesc)}`}>{L.transactionDescription}</Td>
                                <Td className={`whitespace-nowrap font-mono ${hl(mID)}`}>{L.transactionId}</Td>
                                <Td className={`whitespace-nowrap ${hl(mType)}`}>{L.type}</Td>
                                <Td className={`whitespace-nowrap ${hl(mWallet)}`}>{L.walletReference}</Td>

                                {/* RIGHT (no wrap) */}
                                <Td className="border-l-2 border-gray-200 whitespace-nowrap text-center">
                                    {R.sourceIndex}
                                </Td>
                                <Td className={`whitespace-nowrap ${eq(sameProfile)}`}>{R.profileName}</Td>
                                <Td className={`whitespace-nowrap ${hl(mDate)}`}>{R.transactionDate}</Td>
                                <Td className={`whitespace-nowrap text-right font-mono ${hl(mAmt)}`}>
                                    {fmtAmt(R.amount)}
                                </Td>
                                <Td className={`whitespace-nowrap ${eq(sameNarr)}`}>{R.transactionNarrative}</Td>
                                <Td className={`whitespace-nowrap ${eq(sameDesc)}`}>{R.transactionDescription}</Td>
                                <Td className={`whitespace-nowrap font-mono ${hl(mID)}`}>{R.transactionId}</Td>
                                <Td className={`whitespace-nowrap ${hl(mType)}`}>{R.type}</Td>
                                <Td className={`whitespace-nowrap ${hl(mWallet)}`}>{R.walletReference}</Td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};
