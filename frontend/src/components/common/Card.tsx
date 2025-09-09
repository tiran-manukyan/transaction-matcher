import * as React from "react";

export const Card: React.FC<
    React.PropsWithChildren<{ title?: string; className?: string }>
> = ({ title, className, children }) => (
    <div className={`rounded-3xl shadow p-5 bg-white ${className ?? ""}`}>
        {title && (
            <div className="text-base font-semibold text-gray-700 mb-3">{title}</div>
        )}
        {children}
    </div>
);
