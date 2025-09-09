import * as React from "react";

type Tone = "success" | "info" | "danger" | "warning" | "gray" | undefined;

const toneClasses: Record<
    Exclude<Tone, undefined>,
    { wrap: string; value: string; label: string; border: string }
> = {
    gray: {
        wrap: "bg-white",
        border: "border-gray-200",
        value: "text-gray-900",
        label: "text-gray-500",
    },
    success: {
        wrap: "bg-emerald-50",
        border: "border-emerald-200",
        value: "text-emerald-800",
        label: "text-emerald-700",
    },
    info: {
        wrap: "bg-sky-50",
        border: "border-sky-200",
        value: "text-sky-800",
        label: "text-sky-700",
    },
    danger: {
        wrap: "bg-rose-50",
        border: "border-rose-200",
        value: "text-rose-800",
        label: "text-rose-700",
    },
    warning: {
        wrap: "bg-amber-50",
        border: "border-amber-200",
        value: "text-amber-800",
        label: "text-amber-700",
    },
};

function pickTone(tone?: Tone) {
    if (!tone) return toneClasses.gray; // neutral by default
    if (tone === "gray") return toneClasses.gray;
    return toneClasses[tone];
}

export const Stat: React.FC<{
    label: string;
    value: number | string;
    /** success (green), info (blue), danger (red), warning (amber), gray (neutral). Omit for neutral. */
    tone?: Tone;
}> = ({ label, value, tone }) => {
    const t = pickTone(tone);
    return (
        <div
            className={`min-w-[120px] h-24 rounded-2xl border ${t.border} ${t.wrap} shadow-sm px-4 py-3
                  flex flex-col justify-center`}
        >
            <div className={`text-3xl font-semibold leading-tight ${t.value}`}>{value}</div>
            <div className={`mt-1 text-sm font-medium ${t.label}`}>{label}</div>
        </div>
    );
};
