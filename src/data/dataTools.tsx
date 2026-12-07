import { allDataSets } from "./orderedData";
import type { DatasetFilterState } from "../dataSetFilters";
import {
    bColor,
    bColorH,
    pColor,
    pColorH,
    type HeatmapVersion,
    type ChartType,
} from "./constants";

const SECONDS_PER_DAY = 86400; // 60 * 60 * 24
const ROWS_PER_COL = 31; // roughly 30 days in a month

export const filterByDateRange = (
    data: any[],
    dateRange?: [number, number] | null
) => {
    if (!Array.isArray(dateRange) || dateRange.length < 2) {
        return data;
    }
    const [min, max] = dateRange;
    return data.filter((item) => {
        const d = Number(item.date);
        return d >= min && d <= max;
    });
};

export const filterData = (
    data: any[],
    eventName: string,
    dataSet: string,
    dateRange?: [number, number] | null
) => {
    const byMetadata = data.filter(
        (x: any) => x.event === eventName && x.dataSet === dataSet
    );
    return filterByDateRange(byMetadata, dateRange);
};

export const allDataBM = filterData(allDataSets, "B", "M");
export const allDataPM = filterData(allDataSets, "P", "M");
export const allDataBH = filterData(allDataSets, "B", "H");
export const allDataPH = filterData(allDataSets, "P", "H");

export const sumTotals = (arr: any[], event?: string): number => {
    const totals = arr.reduce((sum, item) => {
        if (event && item.event !== event) return sum;
        return sum + (Number(item.totals) || 0);
    }, 0);

    return Number((totals / SECONDS_PER_DAY).toFixed(0));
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

// Compute grouped date maps once and reuse for both arrays and heatmaps
const combinedMapBM = combinedDateCalculation(allDataBM);
const combinedMapBH = combinedDateCalculation(allDataBH);
const combinedMapPM = combinedDateCalculation(allDataPM);
const combinedMapPH = combinedDateCalculation(allDataPH);

export const resultBM = Object.values(combinedMapBM);
export const resultPM = Object.values(combinedMapPM);
export const resultBH = Object.values(combinedMapBH);
export const resultPH = Object.values(combinedMapPH);

export function getDatasetsForChart(
    chartKey: ChartType | "",
    selectedFilters: DatasetFilterState,
    dateRange?: [number, number] | null
) {
    switch (chartKey) {
        case "lineChart":
        case "barChart":
        case "bubble":
            return {
                dataBM: selectedFilters.M_b ? filterByDateRange(resultBM, dateRange) : [],
                dataPM: selectedFilters.M_p ? filterByDateRange(resultPM, dateRange) : [],
                dataBH: selectedFilters.H_b ? filterByDateRange(resultBH, dateRange) : [],
                dataPH: selectedFilters.H_p ? filterByDateRange(resultPH, dateRange) : [],
            };

        case "scatterplot":
            return {
                dataBM: selectedFilters.M_b ? filterByDateRange(allDataBM, dateRange) : [],
                dataPM: selectedFilters.M_p ? filterByDateRange(allDataPM, dateRange) : [],
                dataBH: selectedFilters.H_b ? filterByDateRange(allDataBH, dateRange) : [],
                dataPH: selectedFilters.H_p ? filterByDateRange(allDataPH, dateRange) : [],
            };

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

            grid.push({ x, y, value });
        }
    }

    return grid;
}

const HEATMAP_CONFIG = {
    MB: { result: resultBM, source: combinedMapBM, color: bColor },
    HB: { result: resultBH, source: combinedMapBH, color: bColorH },
    MP: { result: resultPM, source: combinedMapPM, color: pColor },
    HP: { result: resultPH, source: combinedMapPH, color: pColorH },
};

export const getHeatmapData = (
    version: HeatmapVersion,
    dateRange?: [number, number] | null
) => {
    const { result, source, color } = HEATMAP_CONFIG[version];
    const filteredData = filterByDateRange(result, dateRange);
    const { startCol, endCol } = getGridColBounds(filteredData);

    const data = createHeatmapGrid({
        startCol,
        endCol,
        rows: ROWS_PER_COL,
        source,
    });

    return { data, colorChoice: color };
};
