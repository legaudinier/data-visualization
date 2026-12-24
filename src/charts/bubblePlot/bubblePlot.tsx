import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import {
    pColorH,
    bColorH,
    bColor,
    pColor
} from "../../data/constants";
import { EmptyChart } from "../emptyChart";
import { ChartTooltip, type InteractionData } from "../tooltips/chartTooltip";
import "./bubblePlot.css";

const MARGIN = { top: 30, right: 20, bottom: 50, left: 70 };

type BubblePlotProps = {
    width: number;
    height: number;
    hideData: boolean;
    dataBM: any;
    dataPM: any;
    dataBH: any;
    dataPH: any;
};

export const BubblePlot = ({
    width,
    height,
    hideData,
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = []
}: BubblePlotProps) => {
    const BUBBLE_MIN_SIZE = hideData ? 5 : 1;
    const BUBBLE_MAX_SIZE = hideData ? 10 : 50;
    const axesRef = useRef(null);
    const [hovered, setHovered] = useState<InteractionData | null>(null);
    const boundsWidth = width - MARGIN.right - MARGIN.left;
    const boundsHeight = height - MARGIN.top - MARGIN.bottom;
    const activeData = [...dataBM, ...dataPM, ...dataBH, ...dataPH];

    // Scales
    const yScale = useMemo(() => {
        const [min, max] = d3.extent(activeData.map((d: any) => d.totals / 60)) as [
            number,
            number
        ];
        return d3.scaleLinear().domain([min ?? 0, max ?? 0]).range([boundsHeight, 0]).nice();
    }, [activeData, height]);

    const xScale = useMemo(() => {
        const [min, max] = d3.extent(activeData.map((d: any) => d.date)) as [
            number,
            number
        ];
        return d3.scaleLinear().domain([min ?? 0, max ?? 0]).range([0, boundsWidth]).nice();
    }, [activeData, width]);

    const sizeScale = useMemo(() => {
        const [min, max] = d3.extent(activeData.map((d: any) => d.totals / 60)) as [number, number];
        return d3
            .scaleSqrt()
            .domain([min ?? 0, max ?? 0])
            .range([BUBBLE_MIN_SIZE, BUBBLE_MAX_SIZE]);
    }, [activeData, width]);

    // Render the X and Y axis using d3.js, not react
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
    const allShapesBuilder = (data: any, color: string, dataset: string, eventName: string) => {
        return data.map((d: any, i: number) => {
            const cx = xScale(d.date);
            const cy = yScale(d.totals / 60);

            return (
                <circle
                    key={i}
                    className={!hideData ? "bubbleCircle" : undefined}
                    r={sizeScale(d.totals / 60)}
                    cx={cx}
                    cy={cy}
                    opacity={1}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.4}
                    strokeWidth={1}
                    onMouseEnter={() =>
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
                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}
                >
                    {allShapesBuilder(dataBM, bColor, "M", "Feed")}
                    {allShapesBuilder(dataPM, pColor, "M", "Pump")}
                    {allShapesBuilder(dataBH, bColorH, "H", "Feed")}
                    {allShapesBuilder(dataPH, pColorH, "H", "Pump")}
                </g>
                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    ref={axesRef}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}
                />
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
