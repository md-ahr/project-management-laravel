'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type ChartConfig = Record<
    string,
    { label?: string; color?: string } | undefined
>;

type ChartContainerProps = React.ComponentProps<'div'> & {
    config: ChartConfig;
    children: React.ReactNode;
};

function ChartContainer({
    config,
    children,
    className,
    ...props
}: ChartContainerProps) {
    return (
        <div className={cn('w-full', className)} {...props}>
            {children}
        </div>
    );
}

type ChartTooltipContentProps = {
    active?: boolean;
    payload?: Array<{ name: string; value: number; color: string }>;
    label?: string;
};

function ChartTooltipContent({
    active,
    payload,
    label,
}: ChartTooltipContentProps) {
    if (!active || !payload?.length || !label) return null;
    return (
        <div className="rounded-lg border bg-background px-3 py-2 shadow-sm">
            <p className="text-sm font-medium">{label}</p>
            {payload.map((entry) => (
                <p
                    key={entry.name}
                    className="text-muted-foreground text-sm"
                    style={{ color: entry.color }}
                >
                    {entry.name}: {entry.value}
                </p>
            ))}
        </div>
    );
}

export { ChartContainer, ChartTooltipContent };
