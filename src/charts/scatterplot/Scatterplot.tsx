import * as d3 from "d3";
import { AxisLeft } from "./AxisLeft";
import { AxisBottom } from "./AxisBottom";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChartTooltip } from '../tooltips/chartTooltip';
import type { InteractionData } from '../tooltips/chartTooltip';
import { bColor, pColor, bColorH, pColorH, allColor } from '../../data/constants';
import { EmptyChart } from '../emptyChart';
import './scatterplot.css';

const MARGIN = { top: 60, right: 60, bottom: 20, left: 60 };
const BRUSH_HEIGHT = 36;
const BRUSH_GAP = 42;

type ScatterplotProps = {
    width: number;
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
    const [hovered, setHovered] = useState<InteractionData | null>(null);
    const [zoomedXDomain, setZoomedXDomain] = useState<[number, number] | null>(null);
    const brushRef = useRef<SVGGElement | null>(null);
    const brushBehaviorRef = useRef<d3.BrushBehavior<unknown> | null>(null);
    const clipId = useId();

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
    const boundsWidth = Math.max(0, width - MARGIN.right - MARGIN.left);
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
        () => d3.scaleLinear().domain(fullXDomain).range([0, boundsWidth]),
        [fullXDomain, boundsWidth]
    );

    const overviewYScale = useMemo(
        () => d3.scaleLinear().domain(Array.of(0, 24)).range([BRUSH_HEIGHT - 4, 4]),
        []
    );

    // Attach horizontal D3 brush
    useEffect(() => {
        if (!brushRef.current || !showBrush || activeData.length === 0) return;

        const brushGroup = d3.select(brushRef.current);
        const topLeft = Array.of(0, 0) as [number, number];
        const bottomRight = Array.of(boundsWidth, BRUSH_HEIGHT) as [number, number];

        const brush = d3
            .brushX()
            .extent([topLeft, bottomRight])
            .on("brush end", (event) => {
                // Ignore programmatic moves (like resetting)
                if (!event.sourceEvent) return;

                const selection = event.selection as [number, number] | null;
                if (!selection) {
                    setZoomedXDomain(null);
                    return;
                }

                const [x0, x1] = selection;
                if (Math.abs(x1 - x0) < 4) return;

                setHovered(null);
                setZoomedXDomain([overviewXScale.invert(x0), overviewXScale.invert(x1)]);
            });

        brushBehaviorRef.current = brush;
        brushGroup.call(brush);

        return () => {
            brushGroup.on(".brush", null);
        };
    }, [overviewXScale, boundsWidth, showBrush, activeData.length]);

    // Reset brush if filtered data changes or brush is disabled
    useEffect(() => {
        setZoomedXDomain(null);
        if (brushRef.current && brushBehaviorRef.current) {
            d3.select(brushRef.current).call(brushBehaviorRef.current.move, null);
        }
    }, [dataBM, dataPM, dataBH, dataPH, showBrush]);

    if (activeData.length === 0) {
        return <EmptyChart width={width} height={height} />;
    }

    const handleResetBrush = () => {
        setZoomedXDomain(null);
        setHovered(null);
        if (brushRef.current && brushBehaviorRef.current) {
            d3.select(brushRef.current).call(brushBehaviorRef.current.move, null);
        }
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
                        chartWidth: width,
                        chartHeight: height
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
        <div style={{ position: "relative" }}>
            {showBrush && zoomedXDomain && (
                <button
                    type="button"
                    onClick={handleResetBrush}
                    style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        zIndex: 10,
                        padding: "3px 10px",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: allColor,
                        backgroundColor: "white",
                        border: `1px solid ${allColor}`,
                        borderRadius: "6px",
                        cursor: "pointer",
                    }}
                >
                    Reset Range
                </button>
            )}

            <svg width={width} height={height}>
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
                        <g transform={`translate(0, ${boundsHeight + BRUSH_GAP})`}>
                            <rect
                                width={boundsWidth}
                                height={BRUSH_HEIGHT}
                                fill="#f8fafc"
                                stroke="#cbd5e1"
                                rx={4}
                            />
                            {overviewShapes}
                            <g ref={brushRef} />
                        </g>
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
