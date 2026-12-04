import { allDataSets } from "./orderedData";
import type { DatasetFilterState } from '../dataSetFilters';

export type ChartType =
    'scatterplot' | 'p' | 'totals' | 'bHeatmapM' | 'bHeatmapH' | 'pHeatmapM' | 'bubble' | 'pHeatmapH';

export const modalTitles: Record<ChartType, string> = {
    scatterplot: 'Daily Scatterplot',
    p: 'Daily Line Plot',
    totals: 'Bar Chart Totals',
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
        case 'totals':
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


const box = Array.from({ length: 35 }, (_, index) => index);

type HeatmapDataType = { x: any; y: any; value: number }[];

let HeatmapDataB: HeatmapDataType = [];

for (let x = 0; x < 22; x++) {
    for (let y = 0; y < 31; y++) {
        HeatmapDataB.push({
            x: box[x],
            y: box[y],
            value: 0,
        });
    }
}

for (let z = 25; z < HeatmapDataB.length; z++) {
    HeatmapDataB[z].value = combinedMapBM[z].totals
}

export { HeatmapDataB }

let HeatmapDataBH: HeatmapDataType = [];

for (let x = 0; x < 22; x++) {
    for (let y = 0; y < 31; y++) {
        HeatmapDataBH.push({
            x: box[x],
            y: box[y],
            value: 0,
        });
    }
}

for (let z = 0; z < HeatmapDataBH.length; z++) {
    HeatmapDataBH[z].value = combinedMapBH[z]?.totals
}

export { HeatmapDataBH }

let HeatmapDataP: HeatmapDataType = [];

for (let x = 0; x < 12; x++) {
    for (let y = 0; y < 30; y++) {
        HeatmapDataP.push({
            x: box[x],
            y: box[y],
            value: 0,
        });
    }
}

for (let z = 25; z < HeatmapDataP.length; z++) {
    HeatmapDataP[z].value = combinedMapPM[z]?.totals
}

export { HeatmapDataP }

let HeatmapDataPH: HeatmapDataType = [];

for (let x = 0; x < 12; x++) {
    for (let y = 0; y < 30; y++) {
        HeatmapDataPH.push({
            x: box[x],
            y: box[y],
            value: 0,
        });
    }
}

for (let z = 0; z < HeatmapDataPH.length; z++) {
    HeatmapDataPH[z].value = combinedMapPH[z]?.totals
}

export { HeatmapDataPH }
