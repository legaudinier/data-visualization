import { allDataSets } from "./orderedData";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import {
    bColor,
    bColorH,
    pColor,
    pColorH,
    type HeatmapVersion,
    type ChartType,
    type RadialChartType,
} from "./constants";

const SECONDS_PER_DAY = 86400; // 60 * 60 * 24
const ROWS_PER_COL = 30; // roughly 30 days in a month

// Converts decimal hours (e.g. 14.5) or "HH:MM(:SS)" strings into hours (0 - 24)
const parseTimeToHours = (timeVal: number | string): number => {
    if (typeof timeVal === "number") return timeVal;
    if (typeof timeVal === "string" && timeVal.includes(":")) {
        const [hours, minutes = 0, seconds = 0] = timeVal.split(":").map(Number);
        return hours + minutes / 60 + seconds / 3600;
    }
    return Number(timeVal);
};

export const filterByDateAndTimeRange = (
    data: any[],
    dateRange?: [number, number] | null,
    timeRange?: [number, number] | null
) => {
    const hasDateRange =
        Array.isArray(dateRange) &&
        dateRange.length >= 2 &&
        !Number.isNaN(dateRange[0]) &&
        !Number.isNaN(dateRange[1]);

    const hasTimeRange =
        Array.isArray(timeRange) &&
        timeRange.length >= 2 &&
        !Number.isNaN(timeRange[0]) &&
        !Number.isNaN(timeRange[1]);

    if (!hasDateRange && !hasTimeRange) {
        return data;
    }

    return data.filter((item) => {
        if (hasDateRange) {
            const [minDate, maxDate] = dateRange!;
            const d = Number(item.date);
            if (Number.isNaN(d) || d < minDate || d > maxDate) return false;
        }

        if (hasTimeRange) {
            const [minTime, maxTime] = timeRange!;
            // Update 'item.time' if your property is named differently (e.g., item.hour, item.startTime)
            const t = parseTimeToHours(item.time);
            if (Number.isNaN(t) || t < minTime || t > maxTime) return false;
        }

        return true;
    });
};

export const filterData = (
    data: any[],
    eventName: string,
    dataSet: string,
    dateRange?: [number, number] | null,
    timeRange?: [number, number] | null
) => {
    const byMetadata = data.filter(
        (x: any) => x.event === eventName && x.dataSet === dataSet
    );
    return filterByDateAndTimeRange(byMetadata, dateRange, timeRange);
};

export const allDataBM = filterData(allDataSets, "B", "M");
export const allDataPM = filterData(allDataSets, "P", "M");
export const allDataBH = filterData(allDataSets, "B", "H");
export const allDataPH = filterData(allDataSets, "P", "H");

export const sumTotals = (
    arr: any[],
    event?: string,
    field: "totals" | "totalP" = "totals"
): number => {
    const sum = arr.reduce((acc, item) => {
        if (event && item.event !== event) return acc;
        return acc + (Number(item[field]) || 0);
    }, 0);

    if (field === "totalP") {
        return sum;
    }

    return Number((sum / SECONDS_PER_DAY).toFixed(0));
};

const combinedDateCalculation = (data: any[]) => {
    return data.reduce((accumulator: Record<string, any>, currentItem: any) => {
        const key = currentItem.date;

        if (!accumulator[key]) {
            accumulator[key] = { date: key, totals: 0, event: currentItem.event };
        }

        accumulator[key].totals += currentItem.totals;
        return accumulator;
    }, {});
};

// Default unfiltered combined maps
const combinedMapBM = combinedDateCalculation(allDataBM);
const combinedMapBH = combinedDateCalculation(allDataBH);
const combinedMapPM = combinedDateCalculation(allDataPM);
const combinedMapPH = combinedDateCalculation(allDataPH);

export const resultBM = Object.values(combinedMapBM);
export const resultPM = Object.values(combinedMapPM);
export const resultBH = Object.values(combinedMapBH);
export const resultPH = Object.values(combinedMapPH);

// Helper: filter raw records by date & time FIRST, then aggregate daily totals
const getFilteredCombinedResult = (
    rawData: any[],
    dateRange?: [number, number] | null,
    timeRange?: [number, number] | null
) => {
    const filtered = filterByDateAndTimeRange(rawData, dateRange, timeRange);
    return Object.values(combinedDateCalculation(filtered));
};

export function getDatasetsForChart(
    chartKey: ChartType | "",
    selectedFilters: DatasetFilterState,
    dateRange?: [number, number] | null,
    timeRange?: [number, number] | null
) {
    switch (chartKey) {
        case "lineChart":
        // case "barChart":
        case "bubble":
            return {
                dataBM: selectedFilters.M_b ? getFilteredCombinedResult(allDataBM, dateRange, timeRange) : [],
                dataPM: selectedFilters.M_p ? getFilteredCombinedResult(allDataPM, dateRange, timeRange) : [],
                dataBH: selectedFilters.H_b ? getFilteredCombinedResult(allDataBH, dateRange, timeRange) : [],
                dataPH: selectedFilters.H_p ? getFilteredCombinedResult(allDataPH, dateRange, timeRange) : [],
            };

        case "scatterplot":
        case "swimlane":
            return {
                dataBM: selectedFilters.M_b ? filterByDateAndTimeRange(allDataBM, dateRange, timeRange) : [],
                dataPM: selectedFilters.M_p ? filterByDateAndTimeRange(allDataPM, dateRange, timeRange) : [],
                dataBH: selectedFilters.H_b ? filterByDateAndTimeRange(allDataBH, dateRange, timeRange) : [],
                dataPH: selectedFilters.H_p ? filterByDateAndTimeRange(allDataPH, dateRange, timeRange) : [],
            };
        case 'radialChartBM':
            return {
                dataPM: [],
                dataBH: [],
                dataPH: [],
                dataBM: selectedFilters.M_b ? filterByDateAndTimeRange(allDataBM, dateRange, timeRange) : [],
            }

        case 'radialChartPM':
        case 'radialChartPTM':
            return {
                dataBM: [],
                dataBH: [],
                dataPH: [],
                dataPM: selectedFilters.M_p ? filterByDateAndTimeRange(allDataPM, dateRange, timeRange) : [],
            }

        case 'radialChartBH':
            return {
                dataBM: [],
                dataPM: [],
                dataPH: [],
                dataBH: selectedFilters.H_b ? filterByDateAndTimeRange(allDataBH, dateRange, timeRange) : [],
            }

        case 'radialChartPH':
        case 'radialChartPTH':
            return {
                dataBM: [],
                dataPM: [],
                dataBH: [],
                dataPH: selectedFilters.H_p ? filterByDateAndTimeRange(allDataPH, dateRange, timeRange) : [],
            }

        default:
            return {
                dataBM: [],
                dataPM: [],
                dataBH: [],
                dataPH: [],
            };
    }
}

export interface HeatmapCell {
    x: number;
    y: number;
    value: number;
}

export type HeatmapDataType = HeatmapCell[];

interface CombinedEntry {
    totals?: number;
}

interface GridConfig {
    startCol?: number;
    endCol: number;
    rows: number;
    source: Record<string | number, CombinedEntry | undefined>;
}

const getGridColBounds = (data: any[]): { startCol: number; endCol: number } => {
    if (!data || data.length === 0) {
        return { startCol: 1, endCol: 1 };
    }

    const firstDate = Number(data[0]?.date);
    const lastDate = Number(data[data.length - 1]?.date);

    const startCol = Number.isNaN(firstDate) ? 1 : Math.floor(firstDate / ROWS_PER_COL) + 1;
    const endCol = Number.isNaN(lastDate) ? 1 : Math.floor(lastDate / ROWS_PER_COL) + 1;

    return { startCol, endCol };
};

function createHeatmapGrid({
    startCol = 1,
    endCol,
    rows,
    source,
}: GridConfig): HeatmapDataType {
    const grid: HeatmapDataType = [];

    for (let x = startCol; x < endCol; x++) {
        for (let y = 0; y < rows; y++) {
            const index = (x - 1) * rows + y;
            const value = source[index]?.totals ?? 0;

            grid.push({ x, y: y + 1, value });
        }
    }

    return grid;
}

const HEATMAP_CONFIG = {
    MB: { raw: allDataBM, color: bColor },
    HB: { raw: allDataBH, color: bColorH },
    MP: { raw: allDataPM, color: pColor },
    HP: { raw: allDataPH, color: pColorH },
};

export const getHeatmapData = (
    version: HeatmapVersion,
    dateRange?: [number, number] | null,
    timeRange?: [number, number] | null
) => {
    const { raw, color } = HEATMAP_CONFIG[version];
    const filteredRaw = filterByDateAndTimeRange(raw, dateRange, timeRange);
    const filteredSource = combinedDateCalculation(filteredRaw);
    const filteredData = Object.values(filteredSource);
    const { startCol, endCol } = getGridColBounds(filteredData);

    const data = createHeatmapGrid({
        startCol,
        endCol,
        rows: ROWS_PER_COL,
        source: filteredSource,
    });

    return { data, colorChoice: color };
};


export const getRadialColor = (radialChartType: RadialChartType) => {
    switch (radialChartType) {
        case 'BM':
            return bColor;
        case 'BH':
            return bColorH;
        case 'PM':
        case 'PTM':
            return pColor;
        case 'PH':
        case 'PTH':
            return pColorH;
        default:
            return bColor;
    }
}
