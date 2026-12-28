import React from 'react';
import styles from './tooltip.module.css';
import { formatDurationMinutes } from '../../data/timeUtilities';


export type TooltipVariant = 'scatterplot' | 'swimlane' | 'line' | 'heatmap';

export interface InteractionData {
    xPos: number;
    yPos: number;
    variant?: TooltipVariant;

    // Event-based fields (Scatterplot, Swimlane, LineChart)
    name?: string;
    totals?: number;
    duration?: number; // in minutes (Swimlane)
    date?: string | number;
    day?: string | number;
    time?: string;
    dataset?: string;
    // Heatmap fields
    x?: string;
    y?: string;
    value?: number;
    chartWidth: number
    chartHeight: number
}

type TooltipProps = {
    interactionData: InteractionData | null;
};

const formatTimeAmPm = (time?: string): string => {
    if (!time) return '';
    const parts = time.split(':').map(Number);
    if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
        return time;
    }
    let [hours, minutes] = parts;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
};

const formatEventLabel = (name?: string): string => {
    if (!name) return '';
    if (name === 'B' || name.includes('Feed')) return 'Feed';
    if (name === 'P' || name.includes('Pump')) return 'Pump';
    return name;
};

export const ChartTooltip: React.FC<TooltipProps> = ({ interactionData }) => {
    if (!interactionData) return null;

    const {
        xPos,
        yPos,
        variant,
        name,
        totals,
        duration,
        date,
        day,
        time,
        dataset,
        x,
        y,
        value,
        chartHeight,
        chartWidth
    } = interactionData;

    // Infer variant if not explicitly passed
    const resolvedVariant: TooltipVariant =
        variant ??
        (value !== undefined
            ? 'heatmap'
            : dataset !== undefined || time !== undefined
                ? 'scatterplot'
                : 'line');

    // Preserve exact positioning offsets per chart

    const computedTop = yPos >= chartHeight - 150 ? chartHeight - 150 : yPos
    const computedWidth = xPos >= chartWidth - 300 ? chartWidth - 300 : xPos

    const displayDay = day ?? date;
    const durationMinutes =
        duration !== undefined
            ? Math.round(duration)
            : totals !== undefined
                ? Math.round(totals / 60)
                : undefined;

    return (
        <div
            className={styles.tooltip}
            style={{
                left: computedWidth,
                top: computedTop,
            }}
        >
            {resolvedVariant === 'heatmap' && (
                <div>
                    {(x || y) && (
                        <div style={{ fontSize: '0.8em', opacity: 0.85, marginBottom: '2px' }}>
                            {`Day ${y} | Month ${x}`}
                        </div>
                    )}
                    <div>
                        {value === 0 ? ' No Data' : formatDurationMinutes(value ?? 0, true)}
                    </div>
                </div>
            )}

            {resolvedVariant === 'line' && (
                <div>{`${Math.round(totals ?? 0)} minutes`}
                    <br />
                    Dataset: {dataset}
                    <br/>
                    Day: {displayDay}
                    <br />
                    Event: {formatEventLabel(name)}
                    <br />
                </div>
            )}

            {(resolvedVariant === 'scatterplot' || resolvedVariant === 'swimlane') && (
                <div>
                    {dataset && (
                        <>
                            Dataset: {dataset}
                            <br />
                        </>
                    )}
                    {name && (
                        <>
                            Event: {formatEventLabel(name)}
                            <br />
                        </>
                    )}
                    {time && (
                        <>
                            Time: {formatTimeAmPm(time)}
                            <br />
                        </>
                    )}
                    {durationMinutes !== undefined && (
                        <>
                            Duration: {durationMinutes} minutes
                            <br />
                        </>
                    )}
                    {displayDay !== undefined && <>Day: {displayDay}</>}
                </div>
            )}
        </div>
    );
};
