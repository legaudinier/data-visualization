import { allDataSets } from "./orderedData";

export type ChartType =
    'scatterplot' | 'p' | 'totals' | 'bHeatmap' | 'bubble' | 'pHeatmap';

export const MODAL_TITLES: Record<ChartType, string> = {
    scatterplot: 'Daily Scatterplot',
    p: 'Daily Line Plot',
    totals: 'Bar Chart Totals',
    bHeatmap: 'HeatMap - B Data',
    bubble: 'Bubble Plot',
    pHeatmap: 'HeatMap - P Data',
};

// CLEAN UP THIS FILE
// repeating code a bunch

export const bColor = '#672be0'
export const pColor = '#52b1e8'
export const pColorH = '#fda532'
export const bColorH = '#d84832'
export const allColor = '#0b7028'

const filterData = (data: any, eventName: string, dataSet: string) => {
    return data.filter((x: any) => x.event === eventName && x.dataSet === dataSet);
};

export const allDataBM = filterData(allDataSets, 'B', 'M');
export const allDataPM = filterData(allDataSets, 'P', 'M');
export const allDataBH = filterData(allDataSets, 'B', 'H');
export const allDataPH = filterData(allDataSets, 'P', 'H')

const calculateAllTotals = (data: any[], dataSet: string) => {
    return data.reduce((accumulator: any, currentItem: any) => {
        if (currentItem.dataSet !== dataSet) {
            return accumulator;
        }
        const key = currentItem.event;

        // If the category does not exist in our accumulator, initialize it
        if (!accumulator[key]) {
            accumulator[key] = { date: key, totals: 0, event: currentItem.event };
        }

        // Sum the amount into the existing category group
        accumulator[key].totals += currentItem.totals;

        return accumulator;
    }, {});
};

const allTotalsM = calculateAllTotals(allDataSets, 'M');
const allTotalsH = calculateAllTotals(allDataSets, 'H');

export const allTotalsArrayM: any[] = Object.values(allTotalsM);
export const allTotalsArrayH: any[] = Object.values(allTotalsH);

const combinedMapBCalculation = (data: any) => {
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

const combinedMapPCalculation = (data: any) => {
    return data.reduce((accumulator: any, currentItem: any) => {
        const key = currentItem.date;

        // If the category does not exist in our accumulator, initialize it
        if (!accumulator[key]) {
            accumulator[key] = { date: key, pTotals: 0, pEvent: currentItem.event };
        }

        // Sum the amount into the existing category group
        accumulator[key].pTotals += currentItem.totals;

        return accumulator;
    }, {});
}

// Combine all B and P events items and sum their values
export const combinedMap = combinedMapBCalculation(allDataBM);
export const combinedMapH = combinedMapBCalculation(allDataBH)
export const pCombinedMap = combinedMapPCalculation(allDataPM);
export const pCombinedMapH = combinedMapPCalculation(allDataPH);

// Convert the grouped object values back into an array of objects
export const resultB = Object.values(combinedMap);
export const resultP = Object.values(pCombinedMap);

export const resultBH = Object.values(combinedMapH);
export const resultPH = Object.values(pCombinedMapH);

// Combine both resultB and resultP based on their similar date values
// This is for the line chart and bar chart
export const combinedResults = Object.values(
    [...resultB as any, ...resultP as any].reduce((acc: any, current: any) => {
        const key: any = current['date'];
        acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };
        return acc;
    }, {})
);

export const combinedResultsH = Object.values(
    [...resultBH as any, ...resultPH as any].reduce((acc: any, current: any) => {
        const key: any = current['date'];
        acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };
        return acc;
    }, {})
);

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
    HeatmapDataB[z].value = combinedMap[z].totals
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
    HeatmapDataBH[z].value = combinedMapH[z]?.totals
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
    HeatmapDataP[z].value = pCombinedMap[z]?.pTotals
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
    HeatmapDataPH[z].value = pCombinedMapH[z]?.pTotals
}

export { HeatmapDataPH }
