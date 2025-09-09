import * as React from "react";

type Props = {
    heading: string;
    subtitle?: string;
    helperText?: string;
};

export const Header: React.FC<Props> = ({ heading, subtitle, helperText }) => {
    return (
        <div className="flex flex-col gap-1">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                {heading}
            </h2>

            {subtitle && (
                <div className="text-sm text-gray-600 truncate max-w-[560px]" title={subtitle}>
                    {subtitle}
                </div>
            )}

            {helperText && <p className="text-xs text-gray-500">{helperText}</p>}
        </div>
    );
};
