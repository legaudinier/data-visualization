import { useMemo } from "react";
import type { ScaleLinear, ScaleTime } from "d3-scale";
import { timeFormat } from "d3-time-format";

type AxisBottomProps = {
    xScale: ScaleTime<number, number> | ScaleLinear<number, number>;
    pixelsPerTick: number;
    height: number;
};

const TICK_LENGTH = 10;
const formatDate = timeFormat("%b %d");

export const AxisBottom = ({
    xScale,
    pixelsPerTick,
    height,
}: AxisBottomProps) => {
    const [rangeStart, rangeEnd] = xScale.range();

    const ticks = useMemo(() => {
        const width = rangeEnd - rangeStart;
        const numberOfTicksTarget = Math.max(1, Math.floor(width / pixelsPerTick));

        return xScale.ticks(numberOfTicksTarget).map((value) => ({
            value,
            xOffset: xScale(value as any),
        }));
    }, [xScale, rangeStart, rangeEnd, pixelsPerTick]);

    return (
        <>
            {/* Ticks and labels */}
            {ticks.map(({ value, xOffset }, i) => {
                const label =
                    value instanceof Date
                        ? formatDate(value)
                        : formatDate(new Date(value));

                return (
                    <g key={`${String(value)}-${i}`} transform={`translate(${xOffset}, 0)`}>
                        <line
                            y1={TICK_LENGTH}
                            y2={-height - TICK_LENGTH}
                            stroke="#D2D7D3"
                            strokeWidth={0.5}
                            shapeRendering="crispEdges"
                        />
                        <text
                            style={{
                                fontSize: "10px",
                                textAnchor: "middle",
                                fill: "#353936",
                                transform: "rotate(52deg) translateX(39px) translate(-5px, 10px)",
                            }}
                        >
                            {label}
                        </text>
                    </g>
                );
            })}
        </>
    );
};
