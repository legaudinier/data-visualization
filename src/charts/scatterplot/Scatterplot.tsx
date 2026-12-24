import * as d3 from "d3";
import { AxisLeft } from "./AxisLeft";
import { AxisBottom } from "./AxisBottom";
import { useState } from "react";
import { ChartTooltip } from '../tooltips/chartTooltip';
import type { InteractionData } from '../tooltips/chartTooltip';
import { bColor, pColor, bColorH, pColorH } from '../../data/constants';
import { EmptyChart } from '../emptyChart';
import './scatterplot.css';

const MARGIN = { top: 60, right: 60, bottom: 20, left: 60 };

type ScatterplotProps = {
    width: number;
    height: number;
    circleSize: number;
    hideToolTip: boolean;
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
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = [],
}: ScatterplotProps) => {
    const [hovered, setHovered] = useState<InteractionData | null>(null);

    // Explicitly bind each dataset to its fixed color and label before merging
    const activeData = [
        ...dataBM.map((d) => ({ ...d, circleColor: bColor, datasetLabel: d.dataSet })),
        ...dataPM.map((d) => ({ ...d, circleColor: pColor, datasetLabel: d.dataSet })),
        ...dataBH.map((d) => ({ ...d, circleColor: bColorH, datasetLabel: d.dataSet })),
        ...dataPH.map((d) => ({ ...d, circleColor: pColorH, datasetLabel: d.dataSet })),
    ];

    if (activeData.length === 0) {
        return <EmptyChart width={width} height={height} />;
    }

    const boundsWidth = width - MARGIN.right - MARGIN.left;
    const boundsHeight = height - 100;

    const [min, max] = d3.extent(activeData, (d) => d.date);

    // Scales
    const yScale = d3.scaleLinear().domain([0, 24]).range([boundsHeight, 0]);
    const xScale: any = d3
        .scaleTime()
        .domain([min ? new Date(min) : new Date(), max ? new Date(max) : new Date()])
        .range([0, boundsWidth]);

    // Build the shapes
    const allShapes = activeData.map((d, i) => {
        const [hours, minutes] = d.time.split(':').map(Number);
        const cx = xScale(new Date(d.date));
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

    return (
        <div style={{ position: "relative" }}>
            <svg width={width} height={height}>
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

                    {/* Circles */}
                    {allShapes}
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
