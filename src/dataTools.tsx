import { allDataSets } from "./orderedData";

export type ChartType =
    'scatterplot' | 'p' | 'totals' | 'bHeatmap' | 'bubble' | 'pHeatmap';

export const modalTitles: Record<ChartType, string> = {
    scatterplot: 'Daily Scatterplot',
    p: 'Daily Line Plot',
    totals: 'Bar Chart Totals',
    bHeatmap: 'HeatMap - B Data',
    bubble: 'Bubble Plot',
    pHeatmap: 'HeatMap - P Data',
};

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
export const combinedMapBM = combinedMapBCalculation(allDataBM);
export const combinedMapBH = combinedMapBCalculation(allDataBH)
export const combinedMapPM = combinedMapPCalculation(allDataPM);
export const combinedMapPH = combinedMapPCalculation(allDataPH);

// Convert the grouped object values back into an array of objects
export const resultBM = Object.values(combinedMapBM);
export const resultPM = Object.values(combinedMapPM);

export const resultBH = Object.values(combinedMapBH);
export const resultPH = Object.values(combinedMapPH);

// Combine both resultB and resultP based on their similar date values
// This is for the line chart and bar chart
export const combinedResultsM = Object.values(
    [...resultBM as any, ...resultPM as any].reduce((acc: any, current: any) => {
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

export const combinedResultsBM = Object.values(
    [...resultBM as any].reduce((acc: any, current: any) => {
        const key: any = current['date'];
        acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };
        return acc;
    }, {})
);

export const combinedResultsPM = Object.values(
    [...resultPM as any].reduce((acc: any, current: any) => {
        const key: any = current['date'];
        acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };
        return acc;
    }, {})
);

export const combinedResultsBH = Object.values(
    [...resultBH as any].reduce((acc: any, current: any) => {
        const key: any = current['date'];
        acc[key] = acc[key] ? { ...acc[key], ...current } : { ...current };
        return acc;
    }, {})
);

export const combinedResultsPH = Object.values(
    [...resultPH as any].reduce((acc: any, current: any) => {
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
    HeatmapDataP[z].value = combinedMapPM[z]?.pTotals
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
    HeatmapDataPH[z].value = combinedMapPH[z]?.pTotals
}

export { HeatmapDataPH }
