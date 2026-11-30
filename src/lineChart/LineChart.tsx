import { useEffect, useState, useRef } from 'react';
import * as d3 from 'd3';
import type { InteractionData } from '../tooltips/ScatterplotTooltip'
import { LineChartTooltip } from '../tooltips/LineChartTooltip'
import {
    bColor,
    pColor,
    bColorH,
    pColorH,
    combinedResultsBM,
    combinedResultsPM,
    combinedResultsBH,
    combinedResultsPH
} from '../dataTools'

const MARGIN = { top: 30, right: 30, bottom: 50, left: 50 };

type LineChart = {
    width: number;
    height: number;
    dataToggleM: boolean;
    dataToggleH: boolean;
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

    const consolidatedDataMB = dataBM.length > 0 ? combinedResultsBM : []
    const consolidatedDataMP = dataPM.length > 0 ? combinedResultsPM : []

    const consolidatedDataHB = dataBH.length > 0 ? combinedResultsBH : []
    const consolidatedDataHP = dataPH.length > 0 ? combinedResultsPH : []

    // const data = dataBM ? combinedResultsM : [];
    // const dataH = dataBH ? combinedResultsH : [];
    // const activeData = [...data, ...dataH];

    // const data = resultBM;
    // const dataH = resultBM;

    const activeData =
        [...combinedResultsBM,
        ...combinedResultsPM,
        ...combinedResultsBH,
        ...combinedResultsPH];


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

    const lineBuilderMain = () => {
        return d3
            .line<any>()
            .defined((d) => d.totals !== undefined && d.totals !== null)
            .x((d) => xScale(d.date))
            .y((d) => yScale(d.totals / 60));
    }
    // M Data //
    const lineBuilder = lineBuilderMain();
    const linePath = lineBuilder(consolidatedDataMB);
    const pLinePath = lineBuilder(consolidatedDataMP);

    // H Data //
    const lineBuilderH = lineBuilderMain()
    const linePathH = lineBuilderH(consolidatedDataHB);
    const pLineBuilderH = lineBuilderMain()
    const pLinePathH = pLineBuilderH(consolidatedDataHP);


    const circleBuilder = (data: any, fillColor: string, totalsKey: string, timeKey: string) => {
        return data.map((item: any) => {
            return (
                item[totalsKey] !== undefined && (
                    <circle
                        cx={xScale(item.date)}
                        cy={yScale(item[totalsKey] / 60)}
                        r={circleSize}
                        fill={fillColor}
                        stroke={fillColor}
                        opacity={'0.8'}
                        onMouseEnter={(e) =>
                            setHovered({
                                xPos: e.currentTarget.getBoundingClientRect().x,
                                yPos: e.currentTarget.getBoundingClientRect().y,
                                name: item.event,
                                totals: (item[totalsKey] / 60),
                                date: item.date,
                                time: item[timeKey]
                            })
                        }
                        onMouseLeave={() => setHovered(null)}
                    />)
            );
        });
    }

    const allCirclesBM = circleBuilder(consolidatedDataMB, bColor, 'totals', 'time')
    const allCirclesPM = circleBuilder(consolidatedDataMP, pColor, 'totals', 'time')
    const allCirclesBH = circleBuilder(consolidatedDataHB, bColorH, 'totals', 'time')
    const allCirclesPH = circleBuilder(consolidatedDataHP, pColorH, 'totals', 'time')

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
                    {allCirclesBM}
                    {allCirclesPM}
                    {allCirclesBH}
                    {allCirclesPH}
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