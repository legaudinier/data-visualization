export type OrderedDataType = {
    date: number;
    time: any;
    event: string;
    totals: number;
};

import rawDataM from './orderedDataM.json';
import rawDataH from './orderedDataH.json';
import rawDataAll from './consolidatedData.json';

export const orderedDataM = rawDataM as OrderedDataType[];
export const orderedDataH = rawDataH as OrderedDataType[];
export const allDataSets = rawDataAll as OrderedDataType[];

export const emptyData: OrderedDataType[] = [
    {
        "date": 0,
        "time": ":00",
        "event": "B",
        "totals": 0
    },
]


