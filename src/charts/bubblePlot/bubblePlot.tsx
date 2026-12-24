import { useEffect, useId, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import {
    pColorH,
    bColorH,
    bColor,
    pColor
} from "../../data/constants";
import { EmptyChart } from "../emptyChart";
import { ChartTooltip, type InteractionData } from "../tooltips/chartTooltip";
import { ChartBrush } from "../chartBrush/chartBrush";
import { ResetBrushButton } from "../chartBrush/resetBrushButton";
import "./bubblePlot.css";

const MARGIN = { top: 30, right: 20, bottom: 50, left: 70 };
const BRUSH_HEIGHT = 36;
const BRUSH_GAP = 32;

type BubblePlotProps = {
    width?: number;
    height: number;
    hideData: boolean;
    enableBrush?: boolean;
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

export const BubblePlot = ({
    width,
    height,
    hideData,
    enableBrush = true,
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = []
}: BubblePlotProps) => {
    const BUBBLE_MIN_SIZE = hideData ? 5 : 1;
    const BUBBLE_MAX_SIZE = hideData ? 10 : 50;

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
    const showBrush = enableBrush && !hideData;

    const extraBottomSpace = showBrush ? BRUSH_HEIGHT + BRUSH_GAP : 0;
    const boundsWidth = Math.max(0, effectiveWidth - MARGIN.right - MARGIN.left);
    const boundsHeight = Math.max(0, height - MARGIN.top - MARGIN.bottom - extraBottomSpace);

    const activeData = useMemo(
        () => [...dataBM, ...dataPM, ...dataBH, ...dataPH],
        [dataBM, dataPM, dataBH, dataPH]
    );

    const fullXDomain = useMemo<[number, number]>(() => {
        const [min, max] = d3.extent(activeData, (d: any) => Number(d.date));
        return [min ?? 0, max ?? 0];
    }, [activeData]);

    const yExtent = useMemo<[number, number]>(() => {
        const [min, max] = d3.extent(activeData, (d: any) => Number(d.totals) / 60);
        return [min ?? 0, max ?? 0];
    }, [activeData]);

    // Scales
    const yScale = useMemo(() => {
        return d3
            .scaleLinear()
            .domain(yExtent)
            .range([boundsHeight, 0])
            .nice();
    }, [yExtent, boundsHeight]);

    const xScale = useMemo(() => {
        const base = d3
            .scaleLinear()
            .domain(zoomedXDomain ?? fullXDomain)
            .range([0, boundsWidth]);
        return zoomedXDomain ? base : base.nice();
    }, [zoomedXDomain, fullXDomain, boundsWidth]);

    const sizeScale = useMemo(() => {
        return d3
            .scaleSqrt()
            .domain(yExtent)
            .range([BUBBLE_MIN_SIZE, BUBBLE_MAX_SIZE]);
    }, [yExtent, BUBBLE_MIN_SIZE, BUBBLE_MAX_SIZE]);

    // Overview scales for the horizontal brush strip
    const overviewXScale = useMemo(() => {
        return d3.scaleLinear().domain(fullXDomain).range([0, boundsWidth]).nice();
    }, [fullXDomain, boundsWidth]);

    const overviewYScale = useMemo(() => {
        return d3
            .scaleLinear()
            .domain(yExtent)
            .range([BRUSH_HEIGHT - 4, 4])
            .nice();
    }, [yExtent]);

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

    // Render the X and Y axis using d3.js
    useEffect(() => {
        if (!axesRef.current || activeData.length === 0) return;

        const svgElement = d3.select(axesRef.current);
        svgElement.selectAll("*").remove();

        const [xMin, xMax] = xScale.domain();
        const xSpan = Math.max(1, Math.round(xMax - xMin));
        const maxXTicks = hideData ? 5 : Math.max(2, Math.floor(boundsWidth / 60));
        const xTickCount = Math.min(xSpan, maxXTicks);

        const xAxisGenerator = d3
            .axisBottom(xScale)
            .ticks(xTickCount)
            .tickFormat(d3.format("d"));

        svgElement
            .append("g")
            .attr("transform", "translate(0," + (boundsHeight + 5) + ")")
            .call(xAxisGenerator);

        const [yMin, yMax] = yScale.domain();
        const ySpan = Math.max(2, Math.ceil(yMax - yMin));
        const maxYTicks = Math.max(2, Math.floor(boundsHeight / 40));
        const yTickCount = Math.min(ySpan, maxYTicks);

        const yAxisGenerator = d3.axisLeft(yScale).ticks(yTickCount);
        svgElement
            .append("g")
            .attr("transform", "translate(" + -20 + ",0)")
            .call(yAxisGenerator);
    }, [xScale, yScale, boundsHeight, boundsWidth, hideData, activeData.length]);

        // Build the shapes
    const allShapesBuilder = (data: any[], color: string, dataset: string, eventName: string) => {
        return data.map((d: any, i: number) => {
            const cx = xScale(Number(d.date));
            const cy = yScale(Number(d.totals) / 60);

            return (
                <circle
                    key={i}
                    className={!hideData ? "bubbleCircle" : undefined}
                    r={sizeScale(Number(d.totals) / 60)}
                    cx={cx}
                    cy={cy}
                    opacity={1}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.4}
                    strokeWidth={1}
                    onMouseEnter={
                        hideData
                            ? undefined
                            : () =>
                                  setHovered({
                                      xPos: cx,
                                      yPos: cy,
                                      chartWidth: boundsWidth,
                                      chartHeight: boundsHeight,
                                      dataset: d.dataSet ?? dataset,
                                      name: d.event ?? eventName,
                                      totals: d.totals,
                                      date: d.date,
                                      time: d.time,
                                  })
                    }
                    onMouseLeave={hideData ? undefined : () => setHovered(null)}
                />
            );
        });
    };

    const overviewShapesBuilder = (data: any[], color: string, prefix: string) => {
        return data.map((d: any, i: number) => (
            <circle
                key={`${prefix}-${i}`}
                r={1.5}
                cx={overviewXScale(Number(d.date))}
                cy={overviewYScale(Number(d.totals) / 60)}
                fill={color}
                fillOpacity={0.55}
                pointerEvents="none"
            />
        ));
    };

    if (activeData.length === 0) {
        return (
            <div ref={containerRef} style={{ width: width ?? "100%" }}>
                <EmptyChart width={effectiveWidth} height={height} />
            </div>
        );
    }

    const clipPad = BUBBLE_MAX_SIZE + 2;

    return (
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
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}
                >
                    {allShapesBuilder(dataBM, bColor, "M", "Feed")}
                    {allShapesBuilder(dataPM, pColor, "M", "Pump")}
                    {allShapesBuilder(dataBH, bColorH, "H", "Feed")}
                    {allShapesBuilder(dataPH, pColorH, "H", "Pump")}
                </g>

                <g
                    ref={axesRef}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}
                />

                {showBrush && (
                    <g transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}>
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
                            {overviewShapesBuilder(dataBM, bColor, "bm")}
                            {overviewShapesBuilder(dataPM, pColor, "pm")}
                            {overviewShapesBuilder(dataBH, bColorH, "bh")}
                            {overviewShapesBuilder(dataPH, pColorH, "ph")}
                        </ChartBrush>
                    </g>
                )}
            </svg>

            {/* Tooltip */}
            {!hideData && (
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
