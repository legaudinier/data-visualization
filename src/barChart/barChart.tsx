import * as d3 from 'd3';
import {
    bColor,
    pColor,
    bColorH,
    pColorH,
    combinedMapBM,
    combinedMapBH,
    combinedMapPM,
    combinedMapPH,
} from '../dataTools';

const MARGIN = { top: 30, right: 30, bottom: 80, left: 50 };

type BarplotProps = {
    width: number;
    height: number;
    hideData: boolean;
    dataBM: any;
    dataPM: any;
    dataBH: any;
    dataPH: any;
};

export const BarChart = ({
    width,
    height,
    hideData,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
}: BarplotProps) => {
    const resultBM = dataBM.length > 0 ? Object.values(combinedMapBM) : [];
    const resultPM = dataPM.length > 0 ? Object.values(combinedMapPM) : [];
    const resultBH = dataBH.length > 0 ? Object.values(combinedMapBH) : [];
    const resultPH = dataPH.length > 0 ? Object.values(combinedMapPH) : [];

    const activeData = [...resultBH, ...resultPH, ...resultBM, ...resultPM];
    const dateGroups = Array.from(new Set(activeData.map((d: any) => d.date)))
        .sort((a, b) => Number(a) - Number(b));

    const effectiveWidth = hideData ? width : Math.max(width, dateGroups.length * 80);
    const boundsWidth = Math.max(0, effectiveWidth - MARGIN.right - MARGIN.left);
    const boundsHeight = height - MARGIN.top - MARGIN.bottom;
    const BAR_PADDING = 0.1;

    const xScale = d3
        .scaleBand()
        .domain(dateGroups)
        .range([0, boundsWidth])
        .padding(BAR_PADDING);

    // 4 independent slots in fixed order: BM -> PM -> BH -> PH
    const activeSlots = [
        ...(resultBM.length > 0 ? ['BM'] : []),
        ...(resultPM.length > 0 ? ['PM'] : []),
        ...(resultBH.length > 0 ? ['BH'] : []),
        ...(resultPH.length > 0 ? ['PH'] : []),
    ];

    const xSubgroup = d3
        .scaleBand()
        .domain(activeSlots)
        .range([0, xScale.bandwidth()])
        .padding(hideData ? 0.05 : 0.12);

    const max =
        d3.max(activeData, (d: any) =>
            Math.max(d.totals ?? 0, d.pTotals ?? 0) / 60
        ) ?? 10;

    const yScale = d3
        .scaleLinear()
        .domain([Number(max) * 1.1, 0])
        .range([0, boundsHeight]);

    const renderSlotBar = (
        groupX: number,
        slotKey: string,
        rawVal: number | undefined,
        color: string
    ) => {
        const slotX = xSubgroup(slotKey);
        if (rawVal === undefined || slotX === undefined) {
            return null; // Leaves intentional whitespace in this slot
        }

        const minutes = rawVal / 60;
        const barX = groupX + slotX;
        const barWidth = xSubgroup.bandwidth();

        return (
            <g key={slotKey}>
                <rect
                    x={barX}
                    y={yScale(minutes)}
                    width={barWidth}
                    height={boundsHeight - yScale(minutes)}
                    opacity={0.9}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.6}
                    strokeWidth={1}
                    rx={1}
                />
                {!hideData && (
                    <text
                        x={barX + barWidth / 2}
                        y={yScale(minutes) - 8}
                        textAnchor="middle"
                        fontSize={11}
                    >
                        {minutes.toFixed(0)}
                    </text>
                )}
            </g>
        );
    };

    const bmByDate = new Map(resultBM.map((d: any) => [d.date, d]));
    const pmByDate = new Map(resultPM.map((d: any) => [d.date, d]));
    const bhByDate = new Map(resultBH.map((d: any) => [d.date, d]));
    const phByDate = new Map(resultPH.map((d: any) => [d.date, d]));

    const allShapes = dateGroups.map((date: any) => {
        const x = xScale(date);
        if (x === undefined) return null;

        const dBM: any = bmByDate.get(date);
        const dPM: any = pmByDate.get(date);
        const dBH: any = bhByDate.get(date);
        const dPH: any = phByDate.get(date);

        return (
            <g key={date}>
                {/* 4 independent slots: Slot 1 = BM, Slot 2 = PM, Slot 3 = BH, Slot 4 = PH */}
                {renderSlotBar(x, 'BM', dBM?.totals, bColor)}
                {renderSlotBar(x, 'PM', dPM?.pTotals ?? dPM?.totals, pColor)}
                {renderSlotBar(x, 'BH', dBH?.totals, bColorH)}
                {renderSlotBar(x, 'PH', dPH?.pTotals ?? dPH?.totals, pColorH)}

                {!hideData && (
                    <text
                        x={x + xScale.bandwidth() / 2}
                        y={boundsHeight + 16}
                        textAnchor="middle"
                        fontSize={12}
                    >
                        {date}
                    </text>
                )}
            </g>
        );
    });

    const grid = yScale.ticks(5).map((value, i) => (
        <g key={i}>
            <line
                x1={0}
                x2={boundsWidth}
                y1={yScale(value)}
                y2={yScale(value)}
                stroke="#808080"
                opacity={0.2}
            />
            <text
                x={-10}
                y={yScale(value)}
                textAnchor="end"
                alignmentBaseline="central"
                fontSize={9}
                stroke="#808080"
                opacity={0.8}
            >
                {value} mins
            </text>
        </g>
    ));

    return (
        <div>
            <svg width={effectiveWidth} height={height}>
                <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
                    {grid}
                    {allShapes}
                </g>
            </svg>
        </div>
    );
};
