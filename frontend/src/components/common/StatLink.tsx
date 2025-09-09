import * as React from "react";

type Tone = "success" | "info" | "danger" | "warning" | "gray";

const tones: Record<
    Tone,
    { wrap: string; border: string; value: string; label: string; hover: string; ring: string }
> = {
    gray: {
        wrap: "bg-white",
        border: "border-gray-200",
        value: "text-gray-900",
        label: "text-gray-600",
        hover: "hover:bg-gray-50",
        ring: "focus:ring-gray-300",
    },
    success: {
        wrap: "bg-emerald-50",
        border: "border-emerald-200",
        value: "text-emerald-800",
        label: "text-emerald-700",
        hover: "hover:bg-emerald-100",
        ring: "focus:ring-emerald-300",
    },
    info: {
        wrap: "bg-sky-50",
        border: "border-sky-200",
        value: "text-sky-800",
        label: "text-sky-700",
        hover: "hover:bg-sky-100",
        ring: "focus:ring-sky-300",
    },
    danger: {
        wrap: "bg-rose-50",
        border: "border-rose-200",
        value: "text-rose-800",
        label: "text-rose-700",
        hover: "hover:bg-rose-100",
        ring: "focus:ring-rose-300",
    },
    warning: {
        wrap: "bg-amber-50",
        border: "border-amber-200",
        value: "text-amber-800",
        label: "text-amber-700",
        hover: "hover:bg-amber-100",
        ring: "focus:ring-amber-300",
    },
};

export const StatLink: React.FC<{
    label: string;
    value: number | string;
    tone: Tone;
    onClick?: () => void;
}> = ({ label, value, tone, onClick }) => {
    const t = tones[tone];
    return (
        <button
            type="button"
            onClick={onClick}
            className={`min-w-[120px] h-24 w-full rounded-2xl border ${t.border} ${t.wrap} ${t.hover}
                  shadow-sm px-4 py-3 text-left flex flex-col justify-center focus:outline-none
                  focus:ring-2 ${t.ring}`}
        >
            <div className={`text-3xl font-semibold leading-tight ${t.value}`}>{value}</div>
            <div className={`mt-1 text-sm font-medium flex items-center gap-1 ${t.label}`}>
                {label}
                <svg
                    className="opacity-70 group-hover:translate-x-0.5 transition-transform"
                    width="14"
                    height="14"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path
                        d="M7.5 4.5l5 5-5 5"
                        stroke="currentColor"
                        strokeWidth="2"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>
        </button>
    );
};
