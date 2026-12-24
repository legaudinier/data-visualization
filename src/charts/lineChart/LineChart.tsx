import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { ChartTooltip, type InteractionData } from "../tooltips/chartTooltip";
import { bColor, pColor, bColorH, pColorH } from "../../data/constants";
import { EmptyChart } from "../emptyChart";
import "./lineChart.css";

const MARGIN = { top: 30, right: 30, bottom: 50, left: 50 };

type LineChartProps = {
    width: number;
    height: number;
    hideToolTip: boolean;
    circleSize?: number;
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

export const LineChart = ({
    width,
    height,
    circleSize = 3,
    hideToolTip,
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = [],
}: LineChartProps) => {
    const axesRef = useRef<SVGGElement | null>(null);
    const boundsWidth = Math.max(0, width - MARGIN.right - MARGIN.left);
    const boundsHeight = Math.max(0, height - MARGIN.top - MARGIN.bottom);
    const [hovered, setHovered] = useState<InteractionData | null>(null);

    const activeData = useMemo(
        () => [...dataBM, ...dataPM, ...dataBH, ...dataPH],
        [dataBM, dataPM, dataBH, dataPH]
    );

    // Y scale updates dynamically with filtered data
    const yScale = useMemo(() => {
        const [, max] = d3.extent(activeData, (d: any) => Number(d.totals) / 60);
        return d3
            .scaleLinear()
            .domain([0, max ?? 0])
            .nice()
            .range([boundsHeight, 0]);
    }, [activeData, boundsHeight]);

    // X scale updates dynamically to [xMin, xMax] using numeric dates
    const xScale = useMemo(() => {
        const [xMin, xMax] = d3.extent(activeData, (d: any) => Number(d.date));
        return d3
            .scaleLinear()
            .domain([xMin ?? 0, xMax ?? 0])
            .range([0, boundsWidth]);
    }, [activeData, boundsWidth]);

    // Render X and Y axes with automatic tick spacing based on current domain
    useEffect(() => {
        if (!axesRef.current || activeData.length === 0) return;

        const svgElement = d3.select(axesRef.current);
        svgElement.selectAll("*").remove();

        const tickCount = hideToolTip ? 5 : Math.max(2, Math.floor(boundsWidth / 60));
        const xAxisGenerator = d3
            .axisBottom(xScale)
            .ticks(tickCount)
            .tickFormat(d3.format("d"));

        svgElement
            .append("g")
            .attr("transform", `translate(0,${boundsHeight})`)
            .call(xAxisGenerator);

        const yAxisGenerator = d3.axisLeft(yScale);
        svgElement.append("g").call(yAxisGenerator);
    }, [xScale, yScale, boundsWidth, boundsHeight, hideToolTip, activeData.length]);

    const lineBuilder = d3
        .line<any>()
        .defined((d) => d.totals != null)
        .x((d) => xScale(Number(d.date)))
        .y((d) => yScale(Number(d.totals) / 60));

    const linePath = lineBuilder(dataBM);
    const pLinePath = lineBuilder(dataPM);
    const linePathH = lineBuilder(dataBH);
    const pLinePathH = lineBuilder(dataPH);

    const circleBuilder = (data: any[], fillColor: string, prefix: string) => {
        return data.map((item: any, idx: number) => {
            if (item.totals === undefined) return null;

            const cx = xScale(Number(item.date));
            const cy = yScale(Number(item.totals) / 60);

            return (
                <circle
                    key={`${prefix}-${item.date}-${idx}`}
                    className="lineCircle"
                    cx={cx}
                    cy={cy}
                    r={circleSize}
                    fill={fillColor}
                    stroke={fillColor}
                    opacity={0.8}
                    onMouseEnter={() =>
                        setHovered({
                            variant: "line",
                            xPos: cx,
                            yPos: cy,
                            chartWidth: boundsWidth,
                            chartHeight: boundsHeight,
                            name: item.event,
                            totals: Number(item.totals) / 60,
                            date: item.date,
                            time: item.time,
                        })
                    }
                    onMouseLeave={() => setHovered(null)}
                />
            );
        });
    };

    return activeData.length === 0 ? (
        <EmptyChart width={width} height={height} />
    ) : (
        <div style={{ position: "relative" }}>
            <svg width={width} height={height}>
                <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
                    {linePath && (
                        <path
                            d={linePath}
                            stroke={bColor}
                            opacity={0.7}
                            fill="none"
                            strokeWidth={2}
                        />
                    )}
                    {pLinePath && (
                        <path
                            d={pLinePath}
                            stroke={pColor}
                            opacity={0.7}
                            fill="none"
                            strokeWidth={2}
                        />
                    )}
                    {linePathH && (
                        <path
                            d={linePathH}
                            stroke={bColorH}
                            opacity={0.7}
                            fill="none"
                            strokeWidth={2}
                        />
                    )}
                    {pLinePathH && (
                        <path
                            d={pLinePathH}
                            stroke={pColorH}
                            opacity={0.7}
                            fill="none"
                            strokeWidth={2}
                        />
                    )}
                    {circleBuilder(dataBM, bColor, "bm")}
                    {circleBuilder(dataPM, pColor, "pm")}
                    {circleBuilder(dataBH, bColorH, "bh")}
                    {circleBuilder(dataPH, pColorH, "ph")}
                </g>
                <g
                    ref={axesRef}
                    transform={`translate(${MARGIN.left},${MARGIN.top})`}
                />
            </svg>
            {!hideToolTip && (
                <div
                    style={{
                        width: boundsWidth,
                        height: boundsHeight,
                        position: "absolute",
                        top: 0,
                        left: 0,
                        pointerEvents: "none",
                        marginLeft: MARGIN.left,
                        marginTop: MARGIN.top,
                    }}
                >
                    <ChartTooltip interactionData={hovered} />
                </div>
            )}
        </div>
    );
};
