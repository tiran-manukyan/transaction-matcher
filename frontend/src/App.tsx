import * as React from "react";
import {useState} from "react";
import {Dashboard} from "./components/Dashboard";
import {Card} from "./components/common/Card";
import {UnmatchedTable} from "./components/UnmatchedTable";
import {useReconcile} from "./hooks/useReconcile";
import {CloseMatches} from "./components/CloseMatches";
import {InvalidTable} from "./components/InvalidTable";
import {FileButton} from "./components/common/FileButton";

type Tab =
    | "unmatched1"
    | "unmatched2"
    | "close1"
    | "close2"
    | "invalid1"
    | "invalid2";

export default function App() {
    const {data, loading, error, run} = useReconcile();

    // 1) Do NOT open any table automatically after compare — start with null.
    const [activeTab, setActiveTab] = useState<Tab | null>(null);

    const [file1, setFile1] = useState<File | null>(null);
    const [file2, setFile2] = useState<File | null>(null);
    const [file1Name, setFile1Name] = useState<string>("");
    const [file2Name, setFile2Name] = useState<string>("");

    function onSelectFile1(f: File | null) {
        setFile1(f);
        setFile1Name(f?.name ?? "");
    }

    function onSelectFile2(f: File | null) {
        setFile2(f);
        setFile2Name(f?.name ?? "");
    }

    function handleCompare() {
        if (!file1 || !file2) return;
        // ⬅️ Reset/hide any open tables before starting a new compare
        setActiveTab(null);
        run(file1, file2);
    }

    const canCompare = !!file1 && !!file2 && !loading;

    // Support new and old backend shapes
    const f1Unmatched = (data as any)?.file1Unmatched ?? (data as any)?.unmatchedFirst ?? [];
    const f2Unmatched = (data as any)?.file2Unmatched ?? (data as any)?.unmatchedSecond ?? [];
    const f1Close = (data as any)?.file1CloseMatches ?? (data as any)?.closeMatches ?? [];
    const f2Close = (data as any)?.file2CloseMatches ?? [];
    const f1Invalid = (data as any)?.file1Invalid ?? (data as any)?.invalidRecords?.first ?? [];
    const f2Invalid = (data as any)?.file2Invalid ?? (data as any)?.invalidRecords?.second ?? [];

    const file1Label = `File 1 — ${file1Name || "file1.csv"}`;
    const file2Label = `File 2 — ${file2Name || "file2.csv"}`;

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    Transaction Compare
                </h1>

                <Card>
                    <div className="grid md:grid-cols-2 gap-6">
                        <FileButton
                            id="file1"
                            label="Select file 1"
                            fileName={file1Name}
                            onSelect={onSelectFile1}
                            accept=".csv"
                        />
                        <FileButton
                            id="file2"
                            label="Select file 2"
                            fileName={file2Name}
                            onSelect={onSelectFile2}
                            accept=".csv"
                        />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                            onClick={handleCompare}
                            disabled={!canCompare}
                            className="px-8 py-3 rounded-xl shadow bg-sky-600 text-white text-lg font-semibold hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Comparing…" : "Compare Files"}
                        </button>
                        {error && <span className="text-rose-600 text-sm">{error}</span>}
                    </div>
                </Card>

                {data && (
                    <Dashboard
                        data={
                            {
                                file1: (data as any).file1,
                                file2: (data as any).file2,
                                file1Summary: (data as any).file1Summary,
                                file2Summary: (data as any).file2Summary,
                                file1CloseMatches: f1Close,
                                file2CloseMatches: f2Close,
                                file1Unmatched: f1Unmatched,
                                file2Unmatched: f2Unmatched,
                                file1Invalid: f1Invalid,
                                file2Invalid: f2Invalid,
                            } as any
                        }
                        file1Name={file1Name}
                        file2Name={file2Name}
                        goTo={setActiveTab}
                        // 2) pass active tab so dashboard can highlight the selected stat
                        activeTab={activeTab}
                    />
                )}

                {/* Only render a table when you actually clicked something */}
                {data && activeTab && (
                    <div className="mt-6 space-y-6">
                        {activeTab === "unmatched1" && (
                            <UnmatchedTable rows={f1Unmatched} title={file1Label}/>
                        )}
                        {activeTab === "unmatched2" && (
                            <UnmatchedTable rows={f2Unmatched} title={file2Label}/>
                        )}

                        {activeTab === "close1" && (
                            <CloseMatches
                                rows={f1Close}
                                leftTitle={file1Label}
                                rightTitle={file2Label}
                            />
                        )}
                        {activeTab === "close2" && (
                            <CloseMatches
                                rows={f2Close}
                                leftTitle={file2Label}
                                rightTitle={file1Label}
                            />
                        )}

                        {activeTab === "invalid1" && (
                            <InvalidTable title={file1Label} rows={f1Invalid}/>
                        )}
                        {activeTab === "invalid2" && (
                            <InvalidTable title={file2Label} rows={f2Invalid}/>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
