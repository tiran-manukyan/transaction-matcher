import * as React from "react";

type Props = {
    id: string;
    label: string;
    fileName?: string;
    accept?: string;
    onSelect: (file: File | null) => void;
};

export const FileButton: React.FC<Props> = ({
                                                id,
                                                label,
                                                fileName,
                                                accept,
                                                onSelect,
                                            }) => {
    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0] ?? null;
        onSelect(f);
    }

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-base font-medium text-gray-700">
                {label}
            </label>
            <div className="flex items-center gap-3">
                <label
                    htmlFor={id}
                    className="cursor-pointer px-4 py-2 border border-sky-600 text-black font-medium rounded-lg hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-300"
                >
                    Choose File
                </label>
                <span
                    className="text-gray-600 text-sm truncate max-w-[260px]"
                    aria-live="polite"
                >
          {fileName || "No file chosen"}
        </span>
                <input
                    id={id}
                    type="file"
                    accept={accept}
                    className="hidden"
                    onChange={handleChange}
                />
            </div>
        </div>
    );
};
