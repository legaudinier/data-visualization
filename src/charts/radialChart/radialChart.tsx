import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import type { RadialChartType } from '../../data/constants'
import { getRadialColor } from '../../data/dataTools'
import { EmptyChart } from "../emptyChart";

export interface HourlyDataPoint {
    date: number | string;
    time: string;
    event?: string;
    totals: number;
    totalP?: number;
    dataSet?: string;
    [key: string]: unknown;
}

export interface RadialChartProps {
    data: HourlyDataPoint[];
    width?: number;
    height?: number;
    size?: number;
    radialChartType: RadialChartType;
    unit?: string;
    metricKey?: 'totals' | 'totalP';
    valueDivisor?: number;
    hideTooltip?: boolean;
}

interface ParsedEntry {
    dayNum: number;
    minuteOfDay: number; // 0 to 1439
    timeStr: string;
    value: number;
}

interface ThinPieSlice {
    id: string;
    dayNum: number;
    minuteOfDay: number;
    timeStr: string;
    value: number;
    color: string;
    path: string;
}

function parseDayNumber(dateInput?: number | string): number {
    if (typeof dateInput === 'number' && !Number.isNaN(dateInput)) {
        return dateInput;
    }
    if (typeof dateInput === 'string') {
        const trimmed = dateInput.trim();
        if (trimmed) {
            const directNum = Number(trimmed);
            if (!Number.isNaN(directNum)) return directNum;

            const dayMatch = trimmed.match(/(\d+)/);
            if (dayMatch) return Number(dayMatch[1]);
        }
    }
    return 1;
}

/**
 * Parses a time string into exact minute of the day (0 to 1439) 
 */
function parseMinuteOfDay(timeStr: string): number | null {
    const trimmed = timeStr.trim();
    if (!trimmed) return null;

    // 1. ISO or SQL datetime: "2026-12-15T14:30:00Z" or "2026-12-15 14:30:00"
    const isoMatch = trimmed.match(/^\d{4}-\d{2}-\d{2}[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (isoMatch) {
        if (/[Z+-]\d{2}:?\d{2}$|Z$/.test(trimmed)) {
            const parsed = new Date(trimmed);
            if (!Number.isNaN(parsed.getTime())) {
                return parsed.getHours() * 60 + parsed.getMinutes();
            }
        }
        const h = Number(isoMatch[1]);
        const m = Number(isoMatch[2]);
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h * 60 + m;
    }

    // 2. Standalone 12h / 24h time string: "22:54:36", "1:12:00", "2:30 PM", "9"
    const timeMatch = trimmed.match(/^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?\s*(am|pm)?$/i);
    if (timeMatch) {
        let h = Number(timeMatch[1]);
        const m = timeMatch[2] ? Number(timeMatch[2]) : 0;
        const meridiem = timeMatch[4]?.toLowerCase();
        if (meridiem === 'pm' && h < 12) h += 12;
        if (meridiem === 'am' && h === 12) h = 0;
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h * 60 + m;
    }

    // 3. Fallback Date parser
    const fallbackDate = new Date(trimmed);
    if (!Number.isNaN(fallbackDate.getTime())) {
        return fallbackDate.getHours() * 60 + fallbackDate.getMinutes();
    }

    return null;
}

function formatHourAmPm(hour: number): string {
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}${period}`;
}

function formatMinuteAmPm(minuteOfDay: number): string {
    const hour = Math.floor(minuteOfDay / 60) % 24;
    const min = minuteOfDay % 60;
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}:${String(min).padStart(2, '0')}${period}`;
}

function formatDisplayValue(val: number): string {
    return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

export const RadialChart: React.FC<RadialChartProps> = ({
    data,
    width,
    height,
    size = 440,
    unit = 'min',
    metricKey = 'totals',
    radialChartType,
    valueDivisor = 1,
    hideTooltip = false,
}) => {
    const [hoveredSlice, setHoveredSlice] = useState<ThinPieSlice | null>(null);
    const activeSlice = hideTooltip ? null : hoveredSlice;

    const mainColor = getRadialColor(radialChartType);
    const chartWidth = width ?? size;
    const chartHeight = height ?? size;
    const effectiveDiameter = Math.min(chartWidth, chartHeight);

    const { entries, days, maxValue } = useMemo(() => {
        const safeList = Array.isArray(data) ? data : [];
        const divisor = valueDivisor > 0 ? valueDivisor : 1;

        const parsed: ParsedEntry[] = [];
        let currentMax = 0;

        for (const item of safeList) {
            if (!item || typeof item.time !== 'string') continue;
            const minuteOfDay = parseMinuteOfDay(item.time);
            if (minuteOfDay === null) continue;

            const rawMetric =
                metricKey === 'totalP'
                    ? Number(item.totalP ?? 0)
                    : Number(item.totals ?? 0);

            if (Number.isNaN(rawMetric)) continue;

            const val = rawMetric / divisor;
            if (val > currentMax) currentMax = val;

            parsed.push({
                dayNum: parseDayNumber(item.date),
                minuteOfDay,
                timeStr: item.time,
                value: val,
            });
        }

        const uniqueDays = Array.from(new Set(parsed.map((e) => e.dayNum))).sort(
            (a, b) => a - b
        );

        return {
            entries: parsed,
            days: uniqueDays.length > 0 ? uniqueDays : [1],
            maxValue: Math.max(currentMax, 1),
        };
    }, [data, metricKey, valueDivisor]);

    // Distinct shade of mainColor per day (earliest day = lighter tint, latest day = deeper shade)
    const dayShades = useMemo(() => {
        const base = d3.hsl(mainColor);
        const count = days.length;
        const map = new Map<number, string>();

        days.forEach((dayNum, idx) => {
            if (count === 1) {
                map.set(dayNum, base.formatHex());
                return;
            }
            const t = idx / (count - 1);
            const shaded = d3.hsl(
                base.h,
                Math.min(1, base.s * (0.85 + t * 0.2)),
                Math.max(0.28, Math.min(0.76, base.l + 0.18 - t * 0.28))
            );
            map.set(dayNum, shaded.formatHex());
        });

        return map;
    }, [days, mainColor]);

    // --- PROPORTIONAL PIE SLICE RADIAL CLOCK CALCULATIONS ---
    const radialConfig = useMemo(() => {
        const outerRadius = Math.max(20, effectiveDiameter / 2 - 42);
        const innerRadius = hideTooltip ? outerRadius * 0.15 : outerRadius * 0.3;

        // Continuous 24-hour angle scale (1,440 minutes = 2π radians)
        const angleScale = d3
            .scaleLinear()
            .domain([0, 1440])
            .range([0, 2 * Math.PI]);

        // Scale slice angular width inversely with the number of entries:
        // - Fewer entries (e.g., 1–30 on a single day) -> wider wedges (up to 12° total width)
        const entryCount = Math.max(1, entries.length);
        const maxHalfAngle = (2 * Math.PI) / 60;  // ~6° half-angle (12° full wedge) when sparse
        const minHalfAngle = (2 * Math.PI) / 600; // ~0.6° half-angle (1.2° full wedge) when dense
        const sliceHalfAngle = Math.max(
            minHalfAngle,
            Math.min(maxHalfAngle, (2 * Math.PI) / (entryCount * 1.6))
        );

        const radiusScale = d3
            .scaleLinear()
            .domain([0, maxValue])
            .range([innerRadius, outerRadius])
            .clamp(true);

        const arcGenerator = d3
            .arc<{ minuteOfDay: number; value: number }>()
            .innerRadius(innerRadius)
            .outerRadius((d) => radiusScale(d.value))
            .startAngle((d) => angleScale(d.minuteOfDay) - sliceHalfAngle)
            .endAngle((d) => angleScale(d.minuteOfDay) + sliceHalfAngle)
            .cornerRadius(1);

        // Draw taller slices first (back) and shorter slices in front so every slice remains visible
        const sortedEntries = [...entries].sort(
            (a, b) => b.value - a.value || a.dayNum - b.dayNum
        );

        const slices: ThinPieSlice[] = sortedEntries.map((entry, idx) => ({
            id: `${entry.dayNum}-${entry.minuteOfDay}-${idx}`,
            dayNum: entry.dayNum,
            minuteOfDay: entry.minuteOfDay,
            timeStr: entry.timeStr,
            value: entry.value,
            color: dayShades.get(entry.dayNum) ?? mainColor,
            path: arcGenerator({ minuteOfDay: entry.minuteOfDay, value: entry.value }) ?? '',
        }));

        const hourLabels = d3.range(24).map((hour) => {
            const angle = angleScale(hour * 60);
            const labelRadius = outerRadius + 20;
            return {
                hour,
                x: Math.sin(angle) * labelRadius,
                y: -Math.cos(angle) * labelRadius,
            };
        });

        const ticks = radiusScale.ticks(3).filter((t) => t > 0);

        return { innerRadius, outerRadius, slices, hourLabels, ticks, radiusScale };
    }, [entries, dayShades, mainColor, maxValue, effectiveDiameter]);

    const baseFillOpacity = entries.length <= 20 ? 0.88 : 0.72;

    const isEmpty = data.length === 0


    return (
        isEmpty ? (
            <EmptyChart width={width} height={height} />) :
            <div
                style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#ffffff',
                }}
            >
                <svg
                    width={chartWidth}
                    height={chartHeight}
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                >
                    <g transform={`translate(${chartWidth / 2}, ${chartHeight / 2})`}>
                        {/* Concentric Reference Ticks */}
                        {radialConfig.ticks.map((tick) => (
                            <g key={tick}>
                                <circle
                                    r={radialConfig.radiusScale(tick)}
                                    fill="none"
                                    stroke="#e2e8f0"
                                    strokeDasharray="3 3"
                                />
                                {!hideTooltip && <text
                                    y={-radialConfig.radiusScale(tick) - 3}
                                    textAnchor="middle"
                                    fontSize="10"
                                    fill="#94a3b8"
                                >
                                    {formatDisplayValue(tick)}
                                </text>}
                            </g>
                        ))}

                        {/* Single Inner Base Circle */}
                        <circle
                            r={radialConfig.innerRadius}
                            fill="#f8fafc"
                            stroke="#cbd5e1"
                            strokeWidth={1}
                        />

                        {/* Proportional Pie Slices for Every Entry */}
                        {radialConfig.slices.map((slice) => {
                            const isHovered = activeSlice?.id === slice.id;
                            const isSameDay = activeSlice?.dayNum === slice.dayNum;

                            return (
                                <path
                                    key={slice.id}
                                    d={slice.path}
                                    fill={slice.color}
                                    fillOpacity={isHovered ? 1 : isSameDay ? 0.95 : baseFillOpacity}
                                    stroke={isHovered ? '#0f172a' : 'none'}
                                    strokeWidth={isHovered ? 1.25 : 0}
                                    style={{
                                        cursor: hideTooltip ? 'default' : 'pointer',
                                        pointerEvents: hideTooltip ? 'none' : 'auto',
                                    }}
                                    onMouseEnter={
                                        hideTooltip ? undefined : () => setHoveredSlice(slice)
                                    }
                                    onMouseLeave={
                                        hideTooltip ? undefined : () => setHoveredSlice(null)
                                    }
                                />
                            );
                        })}

                        Perimeter AM/PM Hour Labels
                        {radialConfig.hourLabels.map(
                            ({ hour, x, y }) =>
                                hour % 3 === 0 && (
                                    <text
                                        key={hour}
                                        x={x}
                                        y={y}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        fontSize="10"
                                        fontWeight={500}
                                        fill={'#0f172a'}
                                    >
                                        {formatHourAmPm(hour)}
                                    </text>
                                )
                        )}

                        {/* Center Label */}
                        {activeSlice && (
                            <>
                                <text
                                    y={-6}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    fontSize="11"
                                    fontWeight={600}
                                    fill="#475569"
                                >
                                    {`Day ${activeSlice.dayNum}`}
                                </text>
                                <text
                                    y={10}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    fontSize="10"
                                    fill="#64748b"
                                >
                                    {`${formatMinuteAmPm(activeSlice.minuteOfDay)} • ${formatDisplayValue(
                                        activeSlice.value
                                    )}${unit}`}
                                </text>
                            </>
                        )}
                    </g>
                </svg>
            </div>
    );
};

export default RadialChart;
