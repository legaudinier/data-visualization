import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { ChartTooltip, type InteractionData } from "../tooltips/chartTooltip";
import { bColor, pColor, bColorH, pColorH } from "../../data/constants";
import { EmptyChart } from "../emptyChart";
import { ChartBrush } from "../chartBrush/chartBrush";
import { ResetBrushButton } from "../chartBrush/resetBrushButton";
import "./lineChart.css";

const MARGIN = { top: 30, right: 30, bottom: 50, left: 50 };
const BRUSH_HEIGHT = 36;
const BRUSH_GAP = 32;

type LineChartProps = {
    width?: number;
    height: number;
    hideToolTip: boolean;
    enableBrush?: boolean;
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
    enableBrush = true,
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = [],
}: LineChartProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const axesRef = useRef<SVGGElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number>(width ?? 1200);
    const [hovered, setHovered] = useState<InteractionData | null>(null);
    const [zoomedXDomain, setZoomedXDomain] = useState<[number, number] | null>(null);
    const [resetCount, setResetCount] = useState(0);
    const clipId = useId();

    useEffect(() => {
        if (width !== undefined) {
            setMeasuredWidth(width);
            return;
        }
        const el = containerRef.current;
        if (!el) return;

        const updateWidth = () => {
            const rectWidth = Math.floor(el.getBoundingClientRect().width);
            if (rectWidth > 0) setMeasuredWidth(rectWidth);
        };

        updateWidth();
        const observer = new ResizeObserver(updateWidth);
        observer.observe(el);
        return () => observer.disconnect();
    }, [width]);

    const effectiveWidth = width ?? measuredWidth;
    const showBrush = enableBrush && !hideToolTip;

    const extraBottomSpace = showBrush ? BRUSH_HEIGHT + BRUSH_GAP : 0;
    const boundsWidth = Math.max(0, effectiveWidth - MARGIN.right - MARGIN.left);
    const boundsHeight = Math.max(0, height - MARGIN.top - MARGIN.bottom - extraBottomSpace);

    const activeData = useMemo(
        () => [...dataBM, ...dataPM, ...dataBH, ...dataPH],
        [dataBM, dataPM, dataBH, dataPH]
    );

    const fullXDomain = useMemo<[number, number]>(() => {
        const [xMin, xMax] = d3.extent(activeData, (d: any) => Number(d.date));
        return [xMin ?? 0, xMax ?? 0];
    }, [activeData]);

    const yMax = useMemo(() => {
        const [, max] = d3.extent(activeData, (d: any) => Number(d.totals) / 60);
        return max ?? 0;
    }, [activeData]);

    // Y scale updates dynamically with filtered data
    const yScale = useMemo(() => {
        return d3
            .scaleLinear()
            .domain(Array.of(0, yMax))
            .nice()
            .range([boundsHeight, 0]);
    }, [yMax, boundsHeight]);

    // Main X scale (zooms to brushed day range)
    const xScale = useMemo(() => {
        return d3
            .scaleLinear()
            .domain(zoomedXDomain ?? fullXDomain)
            .range([0, boundsWidth]);
    }, [zoomedXDomain, fullXDomain, boundsWidth]);

    // Overview scales for the horizontal brush strip
    const overviewXScale = useMemo(() => {
        return d3.scaleLinear().domain(fullXDomain).range([0, boundsWidth]);
    }, [fullXDomain, boundsWidth]);

    const overviewYScale = useMemo(() => {
        return d3
            .scaleLinear()
            .domain(Array.of(0, yMax))
            .nice()
            .range([BRUSH_HEIGHT - 3, 3]);
    }, [yMax]);

    // Reset brush only when underlying date domain or showBrush changes
    useEffect(() => {
        setZoomedXDomain(null);
        setResetCount((c) => c + 1);
    }, [fullXDomain, showBrush]);

    const handleResetBrush = () => {
        setZoomedXDomain(null);
        setHovered(null);
        setResetCount((c) => c + 1);
    };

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

    const overviewLineBuilder = d3
        .line<any>()
        .defined((d) => d.totals != null)
        .x((d) => overviewXScale(Number(d.date)))
        .y((d) => overviewYScale(Number(d.totals) / 60));

    const linePath = lineBuilder(dataBM);
    const pLinePath = lineBuilder(dataPM);
    const linePathH = lineBuilder(dataBH);
    const pLinePathH = lineBuilder(dataPH);

    const overviewPaths = [
        { key: "bm", path: overviewLineBuilder(dataBM), color: bColor },
        { key: "pm", path: overviewLineBuilder(dataPM), color: pColor },
        { key: "bh", path: overviewLineBuilder(dataBH), color: bColorH },
        { key: "ph", path: overviewLineBuilder(dataPH), color: pColorH },
    ];

     const circleBuilder = (
        data: any[],
        fillColor: string,
        prefix: string,
        dataset: "M" | "H"
    ) => {
        return data.map((item: any, idx: number) => {
            if (item.totals === undefined) return null;

            const cx = xScale(Number(item.date));
            const cy = yScale(Number(item.totals) / 60);

            return (
                <circle
                    key={`${prefix}-${item.date}-${idx}`}
                    className={!hideToolTip ? "lineCircle" : undefined}
                    cx={cx}
                    cy={cy}
                    r={circleSize}
                    fill={fillColor}
                    stroke={fillColor}
                    opacity={0.8}
                    onMouseEnter={
                        hideToolTip
                            ? undefined
                            : () =>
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
                                      dataset: item.dataset ?? dataset,
                                  })
                    }
                    onMouseLeave={hideToolTip ? undefined : () => setHovered(null)}
                />
            );
        });
    };

    const clipPad = circleSize + 2;

    return activeData.length === 0 ? (
        <EmptyChart width={effectiveWidth} height={height} />
    ) : (
        <div
            ref={containerRef}
            style={{ position: "relative", width: width ?? "100%" }}
        >
            {showBrush && zoomedXDomain && (
                <div>
                    <ResetBrushButton onClick={handleResetBrush} />
                </div>
            )}

            <svg width={effectiveWidth} height={height} style={{ display: "block" }}>
                <defs>
                    <clipPath id={clipId}>
                        <rect
                            x={-clipPad}
                            y={-clipPad}
                            width={boundsWidth + clipPad * 2}
                            height={boundsHeight + clipPad * 2}
                        />
                    </clipPath>
                </defs>

                <g
                    clipPath={`url(#${clipId})`}
                    transform={`translate(${MARGIN.left},${MARGIN.top})`}
                >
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
                                       {circleBuilder(dataBM, bColor, "bm", "M")}
                    {circleBuilder(dataPM, pColor, "pm", "M")}
                    {circleBuilder(dataBH, bColorH, "bh", "H")}
                    {circleBuilder(dataPH, pColorH, "ph", "H")}

                </g>

                <g
                    ref={axesRef}
                    transform={`translate(${MARGIN.left},${MARGIN.top})`}
                />

                {showBrush && (
                    <g transform={`translate(${MARGIN.left},${MARGIN.top})`}>
                        <ChartBrush
                            width={boundsWidth}
                            height={BRUSH_HEIGHT}
                            y={boundsHeight + BRUSH_GAP}
                            resetTrigger={resetCount}
                            onBrushChange={(selection) => {
                                setHovered(null);
                                setZoomedXDomain(
                                    selection
                                        ? [
                                              overviewXScale.invert(selection[0]),
                                              overviewXScale.invert(selection[1]),
                                          ]
                                        : null
                                );
                            }}
                        >
                            {overviewPaths.map(
                                ({ key, path, color }) =>
                                    path && (
                                        <path
                                            key={key}
                                            d={path}
                                            stroke={color}
                                            strokeWidth={1.25}
                                            fill="none"
                                            opacity={0.65}
                                            pointerEvents="none"
                                        />
                                    )
                            )}
                        </ChartBrush>
                    </g>
                )}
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
