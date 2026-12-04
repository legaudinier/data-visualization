import { allDataSets } from "./orderedData";
import type { DatasetFilterState } from '../dataSetFilters';

export type ChartType =
    'scatterplot' | 'p' | 'barChart' | 'bHeatmapM' | 'bHeatmapH' | 'pHeatmapM' | 'bubble' | 'pHeatmapH';

export const modalTitles: Record<ChartType, string> = {
    scatterplot: 'Daily Scatterplot',
    p: 'Daily Line Plot',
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

const filterData = (data: any, eventName: string, dataSet: string) => {
    return data.filter((x: any) => x.event === eventName && x.dataSet === dataSet);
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

const combinedResults = (dataSet: any) => {
    return Object.values(
        [...dataSet as any].reduce((acc: any, current: any) => {
            const key: any = current['date'];
            acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };
            return acc;
        }, {})
    );
}

export const combinedResultsBM = combinedResults(resultBM)
export const combinedResultsPM = combinedResults(resultPM)
export const combinedResultsBH = combinedResults(resultBH)
export const combinedResultsPH = combinedResults(resultPH)


export function getDatasetsForChart(
    chartKey: ChartType | '',
    selectedFilters: DatasetFilterState
) {
    switch (chartKey) {
        case 'p':
        case 'barChart':
            return {
                dataBM: selectedFilters.M_b ? combinedResultsBM : [],
                dataPM: selectedFilters.M_p ? combinedResultsPM : [],
                dataBH: selectedFilters.H_b ? combinedResultsBH : [],
                dataPH: selectedFilters.H_p ? combinedResultsPH : [],
            };

        case 'scatterplot':
            return {
                dataBM: selectedFilters.M_b ? allDataBM : [],
                dataPM: selectedFilters.M_p ? allDataPM : [],
                dataBH: selectedFilters.H_b ? allDataBH : [],
                dataPH: selectedFilters.H_p ? allDataPH : [],
            };
        case 'bubble':
            return {
                dataBM: selectedFilters.M_b ? resultBM : [],
                dataPM: selectedFilters.M_p ? resultPM : [],
                dataBH: selectedFilters.H_b ? resultBH : [],
                dataPH: selectedFilters.H_p ? resultPH : [],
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
const rowValue = 31; // roughly 30 days in avmonth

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

export const HeatmapDataB = createHeatmapGrid({
    cols: getGridColsNumber(resultBM),
    rows: rowValue,
    source: combinedMapBM,
});

export const HeatmapDataBH = createHeatmapGrid({
    cols: getGridColsNumber(resultBH),
    rows: rowValue,
    source: combinedMapBH,
});

export const HeatmapDataP = createHeatmapGrid({
    cols: getGridColsNumber(resultPM),
    rows: rowValue,
    source: combinedMapPM,
});

export const HeatmapDataPH = createHeatmapGrid({
    cols: getGridColsNumber(resultPH),
    rows: rowValue,
    source: combinedMapPH,
});
