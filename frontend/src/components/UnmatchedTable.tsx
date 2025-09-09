import * as React from "react";
import { useMemo, useState } from "react";
import type { Txn } from "../types";
import { fmtAmt } from "../utils/format";
import { Th, Td } from "./common/Table";
import { Card } from "./common/Card";
import { Header } from "./common/Header";

export const UnmatchedTable: React.FC<{
    rows?: Txn[];
    title?: string;
}> = ({ rows = [], title }) => {
    const [q, setQ] = useState("");

    const filtered = useMemo(() => {
        const src = Array.isArray(rows) ? rows : [];
        const term = q.trim().toLowerCase();
        if (!term) return src;
        return src.filter((r) =>
            (
                r.profileName +
                r.transactionDate +
                r.amount +
                r.transactionNarrative +
                r.transactionDescription +
                r.transactionId +
                r.type +
                r.walletReference +
                r.sourceIndex
            )
                .toLowerCase()
                .includes(term)
        );
    }, [rows, q]);

    return (
        <Card title={<Header heading="Unmatched records" subtitle={title} />}>
            <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="mb-4 px-4 py-2.5 border rounded-xl w-full md:w-[28rem] text-base focus:ring focus:ring-sky-200 focus:border-sky-400"
            />

            <div className="overflow-auto border rounded-lg">
                {/* wide; prevent wrapping; allow horizontal scroll */}
                <table className="min-w-[1800px] w-full text-[15px]">
                    <thead className="bg-gray-100 text-gray-700">
                    <tr>
                        {/* ORDER: SourceIndex, ProfileName, TransactionDate, TransactionAmount, TransactionNarrative, TransactionDescription, TransactionID, TransactionType, WalletReference */}
                        <Th className="whitespace-nowrap">SourceIndex</Th>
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
                    {filtered.length === 0 ? (
                        <tr>
                            <Td colSpan={9} className="text-center text-gray-500 py-8 whitespace-nowrap">
                                No rows to display
                            </Td>
                        </tr>
                    ) : (
                        filtered.map((r) => (
                            <tr key={`${r.transactionId}-${r.sourceIndex}`} className="odd:bg-white even:bg-gray-50">
                                <Td className="whitespace-nowrap text-center">{r.sourceIndex}</Td>
                                <Td className="whitespace-nowrap">{r.profileName}</Td>
                                <Td className="whitespace-nowrap">{r.transactionDate}</Td>
                                <Td className="whitespace-nowrap text-right font-mono">{fmtAmt(r.amount)}</Td>
                                <Td className="whitespace-nowrap">{r.transactionNarrative}</Td>
                                <Td className="whitespace-nowrap">{r.transactionDescription}</Td>
                                <Td className="whitespace-nowrap">{r.transactionId}</Td>
                                <Td className="whitespace-nowrap">{r.type}</Td>
                                <Td className="whitespace-nowrap" title={r.walletReference}>{r.walletReference}</Td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};
