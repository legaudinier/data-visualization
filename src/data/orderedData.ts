export type OrderedDataType = {
    date: number;
    time: any; // fix this any
    event: string;
    totals: number;
    dataSet: string;
    totalP: number;
};

import rawDataAll from './consolidatedData.json';

export const allDataSets = rawDataAll as OrderedDataType[];