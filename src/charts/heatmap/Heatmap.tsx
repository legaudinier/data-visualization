import { useMemo, useState } from "react";
import * as d3 from "d3";
import { getHeatmapData } from "../../data/dataTools";
import { type HeatmapVersion } from "../../data/constants";
import { ChartTooltip, type InteractionData } from "../tooltips/chartTooltip";
import { EmptyChart } from "../emptyChart";

type HeatmapProps = {
    width: number;
    height: number;
    hideTooltip: boolean;
    heatmapVersion: HeatmapVersion;
    dateRange?: any;
    timeRange?: any;
    showAxisLabels?: boolean;
    xAxisLabel?: string;
    yAxisLabel?: string;
};

export const Heatmap = ({
    width,
    height,
    hideTooltip,
    heatmapVersion,
    dateRange,
    timeRange,
    showAxisLabels = !hideTooltip,
    xAxisLabel = "Month",
    yAxisLabel = "Day",
}: HeatmapProps) => {
    const [hoveredCell, setHoveredCell] = useState<InteractionData | null>(null);

    const margin = useMemo(
        () => ({
            top: 10,
            right: 50,
            bottom: showAxisLabels ? 46 : 30,
            left: showAxisLabels ? 64 : 50,
        }),
        [showAxisLabels]
    );

    const boundsWidth = Math.max(0, width - margin.right - margin.left);
    const boundsHeight = Math.max(0, height - margin.top - margin.bottom);

    const { data, colorChoice } = useMemo(
        () => getHeatmapData(heatmapVersion, dateRange, timeRange),
        [heatmapVersion, dateRange, timeRange]
    );

    const allYGroups = useMemo(() => [...new Set(data.map((d) => String(d.y)))], [data]);
    const allXGroups = useMemo(() => [...new Set(data.map((d) => String(d.x)))], [data]);

    const [min = 0, max = 0] = d3.extent(data.map((d) => d.value));

    const xScale = useMemo(() => {
        return d3
            .scaleBand<string>()
            .range([0, boundsWidth])
            .domain(allXGroups)
            .padding(0.01);
    }, [allXGroups, boundsWidth]);

    const yScale = useMemo(() => {
        return d3
            .scaleBand<string>()
            .range([boundsHeight, 0])
            .domain(allYGroups)
            .padding(0.01);
    }, [allYGroups, boundsHeight]);

    const colorScale = useMemo(() => {
        const domainMax = min === max ? max || 1 : max;
        const domainMin = min === max ? 0 : min;

        return d3
            .scaleLinear<string, string>()
            .range(["#e5dff0", colorChoice])
            .domain([domainMin, domainMax]);
    }, [colorChoice, min, max]);

    // Render non-hovered cells first and hovered cell last so its bold outline isn't overlapped
    const sortedData = useMemo(() => {
        if (!hoveredCell) return data;
        return [...data].sort((a, b) => {
            const aHovered = String(a.x) === hoveredCell.x && String(a.y) === hoveredCell.y;
            const bHovered = String(b.x) === hoveredCell.x && String(b.y) === hoveredCell.y;
            return Number(aHovered) - Number(bHovered);
        });
    }, [data, hoveredCell]);

    const allShapes = sortedData.map((d) => {
        const xKey = String(d.x);
        const yKey = String(d.y);
        const x = xScale(xKey);
        const y = yScale(yKey);

        if (d.value === null || d.value === undefined || x === undefined || y === undefined) {
            return null;
        }

        const isHovered =
            !hideTooltip && hoveredCell?.x === xKey && hoveredCell?.y === yKey;

        return (
            <rect
                key={`${xKey}-${yKey}-${heatmapVersion}`}
                x={x}
                y={y}
                width={xScale.bandwidth()}
                height={yScale.bandwidth()}
                opacity={isHovered ? 1 : 0.99}
                fill={isHovered ? "#ffffff" : colorScale(d.value)}
                rx={0}
                stroke={isHovered ? colorChoice : "white"}
                strokeWidth={isHovered ? 2.5 : 1}
                style={{
                    cursor: hideTooltip ? "default" : "pointer",
                    transition: "fill 120ms ease, stroke-width 120ms ease",
                }}
                onMouseEnter={
                    hideTooltip
                        ? undefined
                        : () => {
                              setHoveredCell({
                                  variant: "heatmap",
                                  x: xKey,
                                  y: yKey,
                                  xPos: x + xScale.bandwidth() + margin.left,
                                  yPos: y + yScale.bandwidth() / 2 + margin.top,
                                  chartWidth: width,
                                  chartHeight: height,
                                  value: Math.round(d.value * 100) / 100,
                              });
                          }
                }
                onMouseLeave={hideTooltip ? undefined : () => setHoveredCell(null)}
            />
        );
    });

    const xLabels = allXGroups.map((name, i) => {
        const x = xScale(name);

        if (x === undefined || hideTooltip) {
            return null;
        }

        return (
            <text
                key={i}
                x={x + xScale.bandwidth() / 2}
                y={boundsHeight + 14}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={10}
                fill="#475569"
            >
                {name}
            </text>
        );
    });

    const yLabels = allYGroups.map((name, i) => {
        const y = yScale(name);

        if (y === undefined || hideTooltip) {
            return null;
        }

        return (
            <text
                key={i}
                x={-8}
                y={y + yScale.bandwidth() / 2}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={10}
                fill="#475569"
            >
                {name}
            </text>
        );
    });

    const isEmpty = data.length === 0 || data.every((d) => !d.value);

    return isEmpty ? (
        <EmptyChart width={width} height={height} />
    ) : (
        <div style={{ position: "relative" }}>
            <svg width={width} height={height} id={`${heatmapVersion}svg`}>
                <g transform={`translate(${margin.left},${margin.top})`}>
                    {allShapes}
                    {xLabels}
                    {yLabels}

                    {showAxisLabels && xAxisLabel && (
                        <text
                            x={boundsWidth / 2}
                            y={boundsHeight + 34}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize={12}
                            fontWeight={600}
                            fill="#475569"
                        >
                            {xAxisLabel}
                        </text>
                    )}

                    {showAxisLabels && yAxisLabel && (
                        <text
                            transform={`translate(${-margin.left + 16}, ${boundsHeight / 2}) rotate(-90)`}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize={12}
                            fontWeight={600}
                            fill="#475569"
                        >
                            {yAxisLabel}
                        </text>
                    )}
                </g>
            </svg>
            {!hideTooltip && <ChartTooltip interactionData={hoveredCell} />}
        </div>
    );
};
