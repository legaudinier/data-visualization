import * as d3 from "d3";
import { AxisLeft } from "./AxisLeft";
import { AxisBottom } from "./AxisBottom";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChartTooltip } from "../tooltips/chartTooltip";
import type { InteractionData } from "../tooltips/chartTooltip";
import { bColor, pColor, bColorH, pColorH } from "../../data/constants";
import { EmptyChart } from "../emptyChart";
import { ChartBrush } from "../chartBrush/chartBrush";
import { ResetBrushButton } from "../chartBrush/resetBrushButton";
import "./scatterplot.css";

const MARGIN = { top: 60, right: 60, bottom: 20, left: 60 };
const BRUSH_HEIGHT = 36;
const BRUSH_GAP = 42;

type ScatterplotProps = {
    width?: number;
    height: number;
    circleSize: number;
    hideToolTip: boolean;
    enableBrush?: boolean;
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

export const Scatterplot = ({
    width,
    height,
    circleSize,
    hideToolTip,
    enableBrush = true,
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = [],
}: ScatterplotProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number>(width ?? 1200);
    const [hovered, setHovered] = useState<InteractionData | null>(null);
    const [zoomedXDomain, setZoomedXDomain] = useState<[number, number] | null>(null);
    const [resetCount, setResetCount] = useState(0);
    const clipId = useId();

    // Measure parent container width whenever explicit `width` prop is omitted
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

    // Explicitly bind each dataset to its fixed color and label before merging
    const activeData = useMemo(
        () => [
            ...dataBM.map((d) => ({ ...d, circleColor: bColor, datasetLabel: d.dataSet })),
            ...dataPM.map((d) => ({ ...d, circleColor: pColor, datasetLabel: d.dataSet })),
            ...dataBH.map((d) => ({ ...d, circleColor: bColorH, datasetLabel: d.dataSet })),
            ...dataPH.map((d) => ({ ...d, circleColor: pColorH, datasetLabel: d.dataSet })),
        ],
        [dataBM, dataPM, dataBH, dataPH]
    );

    const extraBottomSpace = showBrush ? BRUSH_HEIGHT + BRUSH_GAP : 0;
    const boundsWidth = Math.max(0, effectiveWidth - MARGIN.right - MARGIN.left);
    const boundsHeight = Math.max(0, height - 100 - extraBottomSpace);

    const fullXDomain = useMemo<[number, number]>(() => {
        const [min, max] = d3.extent(activeData, (d) => Number(d.date));
        return [min ?? 0, max ?? 0];
    }, [activeData]);

    // Main Y scale (0 to 24 hours)
    const yScale = useMemo(
        () => d3.scaleLinear().domain(Array.of(0, 24)).range([boundsHeight, 0]),
        [boundsHeight]
    );

    const xPad = circleSize + 4;

    // Main X scale (zooms to brushed day range)
    const xScale: any = useMemo(
        () =>
            d3
                .scaleLinear()
                .domain(zoomedXDomain ?? fullXDomain)
                .range([xPad, Math.max(xPad, boundsWidth - xPad)]),
        [zoomedXDomain, fullXDomain, boundsWidth, xPad]
    );

    // Overview X scale for the brush strip (always spans the full day range)
    const overviewXScale = useMemo(
        () =>
            d3
                .scaleLinear()
                .domain(fullXDomain)
                .range([xPad, Math.max(xPad, boundsWidth - xPad)]),
        [fullXDomain, boundsWidth, xPad]
    );

    const overviewYScale = useMemo(
        () => d3.scaleLinear().domain(Array.of(0, 24)).range([BRUSH_HEIGHT - 4, 4]),
        []
    );

    // Reset brush only when underlying date domain or showBrush changes
    useEffect(() => {
        setZoomedXDomain(null);
        setResetCount((c) => c + 1);
    }, [fullXDomain, showBrush]);

    if (activeData.length === 0) {
        return <EmptyChart width={effectiveWidth} height={height} />;
    }

    const handleResetBrush = () => {
        setZoomedXDomain(null);
        setHovered(null);
        setResetCount((c) => c + 1);
    };

    // Main scatterplot circles
    const allShapes = activeData.map((d, i) => {
        const [hours, minutes] = d.time.split(':').map(Number);
        const cx = xScale(Number(d.date));
        const cy = yScale(hours + minutes / 60);

        return (
            <circle
                key={`${d.datasetLabel}-${d.event}-${d.date}-${d.time}-${i}`}
                className={"scatterCircle"}
                r={circleSize}
                cx={cx}
                cy={cy}
                stroke={d.circleColor}
                fill={d.circleColor}
                fillOpacity={0.7}
                onMouseEnter={() =>
                    setHovered({
                        xPos: cx,
                        yPos: cy,
                        dataset: d.datasetLabel,
                        name: d.event,
                        time: d.time,
                        totals: d.totals,
                        date: d.date,
                        chartWidth: effectiveWidth,
                        chartHeight: height,
                    })
                }
                onMouseLeave={() => setHovered(null)}
            />
        );
    });

    // Miniature preview dots inside the brush strip
    const overviewShapes = showBrush
        ? activeData.map((d, i) => {
            const [hours, minutes] = d.time.split(':').map(Number);
            return (
                <circle
                    key={`overview-${i}`}
                    r={1.2}
                    cx={overviewXScale(Number(d.date))}
                    cy={overviewYScale(hours + minutes / 60)}
                    fill={d.circleColor}
                    fillOpacity={0.5}
                    pointerEvents="none"
                />
            );
        })
        : null;

    return (
        <div
            ref={containerRef}
            style={{ position: "relative", width: width ?? "100%" }}
        >
            {showBrush && zoomedXDomain && <ResetBrushButton onClick={handleResetBrush} />}

            <svg width={effectiveWidth} height={height} style={{ display: "block" }}>
                <defs>
                    <clipPath id={clipId}>
                        <rect
                            x={-(circleSize + 2)}
                            y={-(circleSize + 2)}
                            width={boundsWidth + (circleSize + 2) * 2}
                            height={boundsHeight + (circleSize + 2) * 2}
                        />
                    </clipPath>
                </defs>

                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    transform={`translate(${[MARGIN.left, 30].join(",")})`}
                >
                    {/* Y axis */}
                    <AxisLeft yScale={yScale} pixelsPerTick={40} width={boundsWidth} />

                    {/* X axis */}
                    <g transform={`translate(0, ${boundsHeight})`}>
                        <AxisBottom
                            xScale={xScale}
                            pixelsPerTick={30}
                            height={boundsHeight}
                        />
                    </g>

                    {/* Clipped Circles */}
                    <g clipPath={`url(#${clipId})`}>{allShapes}</g>

                    {/* Horizontal Brush Strip underneath the X-axis */}
                    {showBrush && (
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
                            {overviewShapes}
                        </ChartBrush>
                    )}
                </g>
            </svg>

            {/* Tooltip */}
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
