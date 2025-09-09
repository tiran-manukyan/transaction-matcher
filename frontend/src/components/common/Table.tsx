import * as React from "react";

export const Th: React.FC<
    React.PropsWithChildren<{ className?: string; colSpan?: number }>
> = ({children, className, colSpan}) => (
    <th className={`text-left font-semibold px-3 py-2 ${className ?? ""}`} colSpan={colSpan}>
        {children}
    </th>
);

export const Td: React.FC<React.PropsWithChildren<{ className?: string }>> = ({
                                                                                  children,
                                                                                  className,
                                                                              }) => <td
    className={`px-3 py-2 ${className ?? ""}`}>{children}</td>;
