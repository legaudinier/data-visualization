import { useMemo, useState } from "react";
import * as d3 from "d3";
import { getHeatmapData } from "../../data/dataTools";
import { type HeatmapVersion } from '../../data/constants'
import { HeatapTooltip } from "../tooltips/HeatmapTooltip";
import { EmptyChart } from "../emptyChart";

type HeatmapProps = {
    width: number;
    height: number;
    hideTooltip: boolean;
    heatmapVersion: HeatmapVersion;
    dateRange?: any;
    timeRange?: any
};

export type InteractionData = {
    x: string;
    y: string;
    xPos: number;
    yPos: number;
    value: number;
};

const MARGIN = { top: 10, right: 50, bottom: 30, left: 50 };

export const Heatmap = ({
    width,
    height,
    hideTooltip,
    heatmapVersion,
    dateRange,
    timeRange
}: HeatmapProps) => {
    const [hoveredCell, setHoveredCell] = useState<InteractionData | null>(null);

    const boundsWidth = Math.max(0, width - MARGIN.right - MARGIN.left);
    const boundsHeight = Math.max(0, height - MARGIN.top - MARGIN.bottom);

    const { data, colorChoice } = useMemo(
        () => getHeatmapData(heatmapVersion, dateRange, timeRange),
        [heatmapVersion, dateRange, timeRange]
    );

    const allYGroups = useMemo(() => [...new Set(data.map((d) => d.y))], [data]);
    const allXGroups = useMemo(() => [...new Set(data.map((d) => d.x))], [data]);

    const [min = 0, max = 0] = d3.extent(data.map((d) => d.value));

    const xScale = useMemo(() => {
        return d3
            .scaleBand<number>()
            .range([0, boundsWidth])
            .domain(allXGroups)
            .padding(0.01);
    }, [allXGroups, boundsWidth]);

    const yScale = useMemo(() => {
        return d3
            .scaleBand<number>()
            .range([boundsHeight, 0])
            .domain(allYGroups)
            .padding(0.01);
    }, [allYGroups, boundsHeight]);

    const colorScale = useMemo(() => {
        return d3
            .scaleLinear<string, string>()
            .range(["#e5dff0", colorChoice])
            .domain([min, max]);
    }, [colorChoice, min, max]);

    const allShapes = data.map((d, i) => {
        const x = xScale(d.x);
        const y = yScale(d.y);

        if (d.value === null || x === undefined || y === undefined) {
            return null;
        }

        return (
            <rect
                key={`${i}-${heatmapVersion}`}
                x={x}
                y={y}
                width={xScale.bandwidth()}
                height={yScale.bandwidth()}
                opacity={0.99}
                fill={colorScale(d.value)}
                rx={0}
                stroke="white"
                onMouseEnter={() => {
                    setHoveredCell({
                        x: "group " + d.x,
                        y: "group " + d.y,
                        xPos: x + xScale.bandwidth() + MARGIN.left,
                        yPos: y + yScale.bandwidth() / 2 + MARGIN.top,
                        value: Math.round(d.value * 100) / 100,
                    });
                }}
                onMouseLeave={() => setHoveredCell(null)}
                cursor="pointer"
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
                y={boundsHeight + 10}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={10}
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
                x={-5}
                y={y + yScale.bandwidth() / 2}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={10}
            >
                {name}
            </text>
        );
    });

    const isEmpty = data.length === 0 || data.every((d) => !d.value);

    return isEmpty ? (
        <EmptyChart width={width} height={height} />
    ) : (
        <div>
            <svg width={width} height={height} id={`${heatmapVersion}svg`}>
                <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
                    {allShapes}
                    {xLabels}
                    {yLabels}
                </g>
            </svg>
            {!hideTooltip && <HeatapTooltip interactionData={hoveredCell} />}
        </div>
    );
};
