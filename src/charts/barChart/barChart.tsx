import * as d3 from 'd3';
import { bColor, pColor, bColorH, pColorH } from '../../data/constants';
import { EmptyChart } from '../emptyChart'

const MARGIN = { top: 10, right: 30, bottom: 80, left: 60 };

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
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = [],
}: BarplotProps) => {
    const activeData = [...dataBM, ...dataPM, ...dataBH, ...dataPH];

    if (activeData.length === 0) {
        return <EmptyChart width={width} height={height} />;
    }

    const dateGroups = Array.from(new Set(activeData.map((d: any) => d.date)))
        .sort((a, b) => Number(a) - Number(b));

    const effectiveWidth = hideData ? width : Math.max(width, dateGroups.length * 80);
    const boundsWidth = Math.max(0, effectiveWidth - MARGIN.right - MARGIN.left);
    const boundsHeight = hideData ? height - MARGIN.top - 50 : height - MARGIN.top - MARGIN.bottom;
    const BAR_PADDING = 0.1;

    const xScale = d3
        .scaleBand()
        .domain(dateGroups)
        .range([0, boundsWidth])
        .padding(BAR_PADDING);

    // 4 independent slots in fixed order: BM -> PM -> BH -> PH
    const activeSlots = [
        ...(dataBM.length > 0 ? ['BM'] : []),
        ...(dataPM.length > 0 ? ['PM'] : []),
        ...(dataBH.length > 0 ? ['BH'] : []),
        ...(dataPH.length > 0 ? ['PH'] : []),
    ];

    const xSubgroup = d3
        .scaleBand()
        .domain(activeSlots)
        .range([0, xScale.bandwidth()])
        .padding(hideData ? 0.05 : 0.12);

    const max =
        d3.max(activeData, (d: any) =>
            Math.max(d.totals ?? 0, d.totals ?? 0) / 60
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
            return null;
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

    const bmByDate = new Map(dataBM.map((d: any) => [d.date, d]));
    const pmByDate = new Map(dataPM.map((d: any) => [d.date, d]));
    const bhByDate = new Map(dataBH.map((d: any) => [d.date, d]));
    const phByDate = new Map(dataPH.map((d: any) => [d.date, d]));

    const allShapes = dateGroups.map((date: any) => {
        const x = xScale(date);
        if (x === undefined) return null;

        const dBM: any = bmByDate.get(date);
        const dPM: any = pmByDate.get(date);
        const dBH: any = bhByDate.get(date);
        const dPH: any = phByDate.get(date);

        return (
            <g key={date}>
                {renderSlotBar(x, 'BM', dBM?.totals, bColor)}
                {renderSlotBar(x, 'PM', dPM?.totals, pColor)}
                {renderSlotBar(x, 'BH', dBH?.totals, bColorH)}
                {renderSlotBar(x, 'PH', dPH?.totals, pColorH)}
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
                {value} {!hideData && `mins`}
            </text>
        </g>
    ));

    // Show a tick every 100 days when zoomed out (hideData = true), or every day when zoomed in
    const hundredTicks = dateGroups.filter((date) => Number(date) % 100 === 0);
    const visibleTicks = hideData
        ? hundredTicks.length > 0
            ? hundredTicks
            : dateGroups.filter((_, idx) => idx === 0 || idx === dateGroups.length - 1)
        : dateGroups;

    const bottomAxis = (
        <g transform={`translate(0, ${boundsHeight})`}>
            {/* Solid bottom baseline */}
            <line
                x1={0}
                x2={boundsWidth}
                y1={0}
                y2={0}
                stroke="#808080"
                strokeWidth={1}
                opacity={0.6}
            />
            {/* Tick marks and labels every 100 */}
            {visibleTicks.map((date: any) => {
                const x = xScale(date);
                if (x === undefined) return null;
                const tickX = x + xScale.bandwidth() / 2;

                return (
                    <g key={date} transform={`translate(${tickX}, 0)`}>
                        <line
                            y1={0}
                            y2={6}
                            stroke="#808080"
                            strokeWidth={1}
                            opacity={0.6}
                        />
                        <text
                            y={20}
                            textAnchor="middle"
                            fontSize={11}
                            fill="#374151"
                        >
                            {date}
                        </text>
                    </g>
                );
            })}
        </g>
    );

    return (
        <div>
            <svg width={effectiveWidth} height={height}>
                <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
                    {grid}
                    {allShapes}
                    {bottomAxis}
                </g>
            </svg>
        </div>
    );
};
