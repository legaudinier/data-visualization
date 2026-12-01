import { useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";
import {
    resultBM,
    resultPM,
    resultBH,
    resultPH,
    pColorH,
    bColorH,
    bColor,
    pColor
} from "../dataTools";

const MARGIN = { top: 30, right: 0, bottom: 50, left: 100 }

type BubblePlotProps = {
    width: number;
    height: number;
    hideData: boolean;
    dataBM: any
    dataPM: any
    dataBH: any
    dataPH: any
};

export const BubblePlot = ({
    width,
    height,
    hideData,
    dataBM,
    dataPM,
    dataBH,
    dataPH
}: BubblePlotProps) => {
    const BUBBLE_MIN_SIZE = hideData ? 5 : 1;
    const BUBBLE_MAX_SIZE = hideData ? 10 : 50;
    const axesRef = useRef(null);
    const boundsWidth = width - MARGIN.right - MARGIN.left;
    const boundsHeight = height - MARGIN.top - MARGIN.bottom;

    const consolidatedDataMB = dataBM?.length > 0 ? resultBM : []
    const consolidatedDataMP = dataPM?.length > 0 ? resultPM : []
    const consolidatedDataHB = dataBH?.length > 0 ? resultBH : []
    const consolidatedDataHP = dataPH?.length > 0 ? resultPH : []

    const activeData =
        [...consolidatedDataHB,
        ...consolidatedDataHP,
        ...consolidatedDataMB,
        ...consolidatedDataMP];

    // Scales
    const yScale = useMemo(() => {
        const [min, max] = d3.extent(activeData.map((d: any) => d.totals / 60)) as [
            number,
            number
        ];
        return d3.scaleLinear().domain([min, max]).range([boundsHeight, 0]).nice();
    }, [activeData, height]);


    const xScale = useMemo(() => {
        const [min, max] = d3.extent(activeData.map((d: any) => d.date)) as [
            number,
            number
        ];
        return d3.scaleLinear().domain([min, max]).range([0, boundsWidth]).nice();
    }, [activeData, width]);

    const sizeScale = useMemo(() => {
        const [min, max] = d3.extent(activeData.map((d: any) => d.totals / 60)) as [number, number];
        return d3
            .scaleSqrt()
            .domain([min, max])
            .range([BUBBLE_MIN_SIZE, BUBBLE_MAX_SIZE]);
    }, [activeData, width]);

    // Render the X and Y axis using d3.js, not react
    useEffect(() => {
        const svgElement = d3.select(axesRef.current);
        svgElement.selectAll("*").remove();

        // add more ticks here
        const xAxisGenerator = d3.axisBottom(xScale);
        svgElement
            .append("g")
            .attr("transform", "translate(0," + (boundsHeight + 20) + ")")
            .call(xAxisGenerator);

        const yAxisGenerator = d3.axisLeft(yScale);
        svgElement
            .append("g")
            .attr("transform", "translate(" + -20 + ",0)")
            .call(yAxisGenerator);
    }, [xScale, yScale, boundsHeight, boundsWidth]);

    // Build the shapes
    const allShapesBuilder = (data: any, color: string, totalsKey: string) => {
        return data.map((d: any, i: number) => {
            return (
                <circle
                    key={i}
                    r={sizeScale(d[totalsKey] / 60)}
                    cx={xScale(d.date)}
                    cy={yScale(d[totalsKey] / 60)}
                    opacity={1}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.4}
                    strokeWidth={1}
                />
            );
        });
    }
    const allShapesMB = allShapesBuilder(consolidatedDataMB, bColor, 'totals')
    const allShapesMP = allShapesBuilder(consolidatedDataMP, pColor, 'pTotals')
    const allShapesHB = allShapesBuilder(consolidatedDataHB, bColorH, 'totals')
    const allShapesHP = allShapesBuilder(consolidatedDataHP, pColorH, 'pTotals')


    console.log('allShapesMP', consolidatedDataMP)

    return (
        <div>
            <svg width={width} height={height}>
                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}
                >
                    {allShapesMB}
                    {allShapesMP}
                    {allShapesHB}
                    {allShapesHP}
                </g>
                <g
                    width={boundsWidth}
                    height={boundsHeight}
                    ref={axesRef}
                    transform={`translate(${[MARGIN.left, MARGIN.top].join(",")})`}
                />
            </svg>
        </div>
    );
};
