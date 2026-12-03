export type OrderedDataType = {
    date: number;
    time: any;
    event: string;
    totals: number;
};

import rawDataAll from '../consolidatedData.json';

export const allDataSets = rawDataAll as OrderedDataType[];


