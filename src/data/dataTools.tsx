import { allDataSets } from "./orderedData";
import type { DatasetFilterState } from '../dataSetFilters';

export type ChartType =
    'scatterplot' | 'lineChart' | 'barChart' | 'bHeatmapM' | 'bHeatmapH' | 'pHeatmapM' | 'bubble' | 'pHeatmapH';

export type HeatmapVersion = "HB" | "MB" | "HP" | "MP";

export const modalTitles: Record<ChartType, string> = {
    scatterplot: 'Daily Scatterplot',
    lineChart: 'Daily Line Plot',
    barChart: 'Bar Chart Totals',
    bHeatmapM: 'HeatMap - Feed Data',
    pHeatmapM: 'HeatMap - Pump Data',
    bHeatmapH: 'HeatMap - Feed Data',
    pHeatmapH: 'HeatMap - Pump Data',
    bubble: 'Bubble Plot',
};

export const bColor = '#672be0'
export const pColor = '#004973'
export const pColorH = '#ff9a17'
export const bColorH = '#e62103'
export const allColor = '#0b7028'

const filterData = (
    data: any[],
    eventName: string,
    dataSet: string,
    dateRange?: [number, number]
) => {
    return data.filter((x: any) => {
        const matchesMeta = x.event === eventName && x.dataSet === dataSet;
        if (!matchesMeta) return false;

        if (!dateRange) return true;

        const [min, max] = dateRange;
        const itemDate = Number(x.date);
        return itemDate >= min && itemDate <= max;
    });
};


export const allDataBM = filterData(allDataSets, 'B', 'M');
export const allDataPM = filterData(allDataSets, 'P', 'M');
export const allDataBH = filterData(allDataSets, 'B', 'H');
export const allDataPH = filterData(allDataSets, 'P', 'H')

const calculateEventTotals = (data: any[], dataSet: string) => {
    return data.reduce((accumulator: any, currentItem: any) => {
        if (currentItem.dataSet !== dataSet) {
            return accumulator;
        }
        const key = currentItem.event;

        // If the category does not exist in our accumulator, initialize it
        if (!accumulator[key]) {
            accumulator[key] = { totals: 0, event: currentItem.event };
        }

        // Sum the amount into the existing category group
        accumulator[key].totals += Number(currentItem.totals);

        return accumulator;
    }, {});
};

const allTotalsM = calculateEventTotals(allDataSets, 'M');
const allTotalsH = calculateEventTotals(allDataSets, 'H');

export const allTotalsArrayM: any[] = Object.values(allTotalsM);
export const allTotalsArrayH: any[] = Object.values(allTotalsH);

const combinedDateCalculation = (data: any) => {
    return data.reduce((accumulator: any, currentItem: any) => {
        const key = currentItem.date;

        // If the category does not exist in our accumulator, initialize it
        if (!accumulator[key]) {
            accumulator[key] = { date: key, totals: 0, event: currentItem.event };
        }

        // Sum the amount into the existing category group
        accumulator[key].totals += currentItem.totals;

        return accumulator;
    }, {});
}

// Combine all B and P events items and sum their values
export const combinedMapBM = combinedDateCalculation(allDataBM);
export const combinedMapBH = combinedDateCalculation(allDataBH)
export const combinedMapPM = combinedDateCalculation(allDataPM);
export const combinedMapPH = combinedDateCalculation(allDataPH);

// Convert the grouped object values back into an array of objects
export const resultBM = Object.values(combinedMapBM);
export const resultPM = Object.values(combinedMapPM);
export const resultBH = Object.values(combinedMapBH);
export const resultPH = Object.values(combinedMapPH);

const combinedResults = (
    dataSet: any[],
    dateRange?: [any, any] | null
): any[] => {
    const startMs = dateRange ? new Date(dateRange[0]).getTime() : null;
    const endMs = dateRange ? new Date(dateRange[1]).getTime() : null;

    const groupedByDate = dataSet.reduce((acc: Record<string, any>, current: any) => {
        const itemMs = new Date(current.date).getTime();

        if (Number.isNaN(itemMs)) return acc;
        if (startMs !== null && itemMs < startMs) return acc;
        if (endMs !== null && itemMs > endMs) return acc;

        const key = current.date;
        acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };

        return acc;
    }, {});

    return Object.values(groupedByDate);
};

export const filterByDateRange = (data: any[], dateRange: [number, number]) => {
    const [min, max] = dateRange;
    return data.filter((item) => item.date >= min && item.date <= max);
};

export function getDatasetsForChart(
    chartKey: ChartType | '',
    selectedFilters: DatasetFilterState,
    dateRange?: any
) {
    switch (chartKey) {
        case 'lineChart':
        case 'barChart':
            return {
                dataBM: selectedFilters.M_b ? combinedResults(resultBM, dateRange) : [],
                dataPM: selectedFilters.M_p ? combinedResults(resultPM, dateRange) : [],
                dataBH: selectedFilters.H_b ? combinedResults(resultBH, dateRange) : [],
                dataPH: selectedFilters.H_p ? combinedResults(resultPH, dateRange) : [],
            };

        case 'scatterplot':
            return {
                dataBM: selectedFilters.M_b ? filterData(allDataSets, 'B', 'M', dateRange) : [],
                dataPM: selectedFilters.M_p ? filterData(allDataSets, 'P', 'M', dateRange) : [],
                dataBH: selectedFilters.H_b ? filterData(allDataSets, 'B', 'H', dateRange) : [],
                dataPH: selectedFilters.H_p ? filterData(allDataSets, 'P', 'H', dateRange) : [],
            };
        case 'bubble':
            return {
                dataBM: selectedFilters.M_b ? filterByDateRange(resultBM, dateRange) : [],
                dataPM: selectedFilters.M_p ? filterByDateRange(resultPM, dateRange) : [],
                dataBH: selectedFilters.H_b ? filterByDateRange(resultBH, dateRange) : [],
                dataPH: selectedFilters.H_p ? filterByDateRange(resultPH, dateRange) : [],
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
    cols: number;
    rows: number;
    source: readonly (CombinedEntry | undefined)[];
}
const rowValue = 31; // roughly 30 days in a month

const getGridColsNumber = (data: any) => {
    return Math.floor((data[data.length - 1].date) / rowValue) + 1;
}

function createHeatmapGrid({
    cols,
    rows,
    source,
}: GridConfig): HeatmapDataType {
    const grid: HeatmapDataType = [];

    for (let x = 1; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
            const index = grid.length;
            const value = (source[index]?.totals ?? 0);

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
    dateRange: any
) => {
    const { result, source, color } = HEATMAP_CONFIG[version];

    const data = createHeatmapGrid({
        cols: getGridColsNumber(filterByDateRange(result, dateRange)),
        rows: rowValue,
        source,
    });

    return { data, colorChoice: color };
};


export const HeatmapDataB = (dateRange: any) => {
    return createHeatmapGrid({
        cols: getGridColsNumber(filterByDateRange(resultBM, dateRange)),
        rows: rowValue,
        source: combinedMapBM,
    });
}

export const HeatmapDataBH = (dateRange: any) => {
    return createHeatmapGrid({
        cols: getGridColsNumber(filterByDateRange(resultBH, dateRange)),
        rows: rowValue,
        source: combinedMapBH,
    });
}

export const HeatmapDataP = (dateRange: any) => {
    return createHeatmapGrid({
        cols: getGridColsNumber(filterByDateRange(resultPM, dateRange)),
        rows: rowValue,
        source: combinedMapPM,
    });
}

export const HeatmapDataPH = (dateRange: any) => {
    return createHeatmapGrid({
        cols: getGridColsNumber(filterByDateRange(resultPH, dateRange)),
        rows: rowValue,
        source: combinedMapPH,
    });
}

