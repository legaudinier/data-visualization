import { useEffect, useState, useRef } from 'react';
import * as d3 from 'd3';
import type { InteractionData } from '../tooltips/ScatterplotTooltip'
import { LineChartTooltip } from '../tooltips/LineChartTooltip'
import {
    bColor,
    pColor,
    bColorH,
    pColorH
} from '../dataTools'

const MARGIN = { top: 30, right: 30, bottom: 50, left: 50 };

type LineChart = {
    width: number;
    height: number;
    hideToolTip: boolean
    circleSize: number
    dataBM: any
    dataPM: any
    dataBH: any
    dataPH: any
};

export const LineChart = ({
    width,
    height,
    circleSize,
    hideToolTip,
    dataBM,
    dataPM,
    dataBH,
    dataPH
}: LineChart) => {
    // bounds = area inside the graph axis = calculated by substracting the margins
    const axesRef = useRef(null);
    const boundsWidth = width - MARGIN.right - MARGIN.left;
    const boundsHeight = height - MARGIN.top - MARGIN.bottom;
    const dateTicks: number[] = [];
    const [hovered, setHovered] = useState<InteractionData | null>(null);

    const activeData =
        [...dataBM,
        ...dataPM,
        ...dataBH,
        ...dataPH];


    if (hideToolTip) {
        for (let i = 0; i <= 700; i += 100) {
            dateTicks.push(i);
        }
    }
    else {
        for (let i = 0; i <= 700; i += 10) {
            dateTicks.push(i);
        }
    }

    // Y axis
    const [, max] = d3.extent(activeData, (d: any) => (d.totals / 60));
    const yScale = d3
        .scaleLinear()
        .domain([0, max || 0])
        .range([boundsHeight, 0]);

    // X axis
    const [, xMax] = d3.extent(activeData, (d: any) => d.date);
    const xScale = d3
        .scaleLinear()
        .domain([0, xMax || 0])
        .range([0, boundsWidth]);

    // Render the X and Y axis using d3.js, not react
    useEffect(() => {
        const svgElement = d3.select(axesRef.current);
        svgElement.selectAll('*').remove();
        const xAxisGenerator = d3.axisBottom(xScale).tickValues(dateTicks);
        svgElement
            .append('g')
            .attr('transform', 'translate(0,' + boundsHeight + ')')
            .call(xAxisGenerator);

        const yAxisGenerator = d3.axisLeft(yScale);
        svgElement.append('g').call(yAxisGenerator);
    }, [xScale, yScale, boundsHeight]);

    const lineBuilder = d3
        .line<any>()
        .defined((d) => d.totals != null)
        .x((d) => xScale(d.date))
        .y((d) => yScale(d.totals / 60));

    const linePath = lineBuilder(dataBM);
    const pLinePath = lineBuilder(dataPM);
    const linePathH = lineBuilder(dataBH);
    const pLinePathH = lineBuilder(dataPH);

    const circleBuilder = (data: any, fillColor: string) => {
        return data.map((item: any) => {
            return (
                item.totals !== undefined && (
                    <circle
                        cx={xScale(item.date)}
                        cy={yScale(item.totals / 60)}
                        r={circleSize}
                        fill={fillColor}
                        stroke={fillColor}
                        opacity={'0.8'}
                        onMouseEnter={(e) =>
                            setHovered({
                                xPos: e.currentTarget.getBoundingClientRect().x,
                                yPos: e.currentTarget.getBoundingClientRect().y,
                                name: item.event,
                                totals: (item.totals / 60),
                                date: item.date,
                                time: item.time
                            })
                        }
                        onMouseLeave={() => setHovered(null)}
                    />)
            );
        });
    }

    return (
        <div>
            <svg width={width} height={height}>
                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(',')})`}
                >
                    {linePath &&
                        <path
                            d={linePath}
                            stroke={bColor}
                            opacity={'0.7'}
                            fill="none"
                            strokeWidth={2}
                        />}
                    {pLinePath &&
                        <path
                            d={pLinePath}
                            stroke={pColor}
                            opacity={'0.7'}
                            fill="none"
                            strokeWidth={2}
                        />}
                    {linePathH &&
                        <path
                            d={linePathH}
                            stroke={bColorH}
                            opacity={'0.7'}
                            fill="none"
                            strokeWidth={2}
                        />}
                    {pLinePathH &&
                        <path
                            d={pLinePathH}
                            stroke={pColorH}
                            opacity={'0.7'}
                            fill="none"
                            strokeWidth={2}
                        />}
                    {circleBuilder(dataBM, bColor)}
                    {circleBuilder(dataPM, pColor)}
                    {circleBuilder(dataBH, bColorH)}
                    {circleBuilder(dataPH, pColorH)}
                </g>
                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    ref={axesRef}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(',')})`}
                />
            </svg>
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
                {!hideToolTip && <LineChartTooltip interactionData={hovered} />}
            </div>
        </div>
    );
};