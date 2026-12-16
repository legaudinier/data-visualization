import type { DatasetFilterState } from '../filters/dataSetFilters'

export type ChartType =
    'scatterplot'
    | 'lineChart'
    | 'barChart'
    | 'bHeatmapM'
    | 'bHeatmapH'
    | 'pHeatmapM'
    | 'bubble'
    | 'pHeatmapH'
    | 'radialChartBM'
    | 'radialChartPM'
    | 'radialChartBH'
    | 'radialChartPH'
    | 'radialChartPTM'
    | 'radialChartPTH';

export type HeatmapVersion = "HB" | "MB" | "HP" | "MP";

export type RadialChartType =
    | 'BM'
    | 'PM'
    | 'BH'
    | 'PH'
    | 'PTM'
    | 'PTH';

export const modalTitles: Record<ChartType, string> = {
    scatterplot: 'Daily Scatterplot',
    lineChart: 'Daily Line Plot',
    barChart: 'Bar Chart Totals',
    bHeatmapM: 'M: HeatMap - Feed Data',
    pHeatmapM: 'M: HeatMap - Pump Data',
    bHeatmapH: 'H: HeatMap - Feed Data',
    pHeatmapH: 'H: HeatMap - Pump Data',
    bubble: 'Bubble Plot',
    radialChartBM: 'Radial Chart',
    radialChartPM: 'Radial Chart',
    radialChartBH: 'Radial Chart',
    radialChartPH: 'Radial Chart',
    radialChartPTM: 'Radial Chart',
    radialChartPTH: 'Radial Chart',
};

export const bColor = '#672be0'
export const pColor = '#004973'
export const pColorH = '#ff9a17'
export const bColorH = '#e62103'
export const allColor = '#0b7028'

type ChipSlotConfig = {
    id: 'bm' | 'bh' | 'pm' | 'ph';
    filterKey: keyof DatasetFilterState;
    label: string;
    ariaPrefix: string;
    color: string;
};

export const CHIP_SLOT_CONFIG: ChipSlotConfig[] = [
    {
        id: 'bm',
        filterKey: 'M_b',
        label: 'Feed',
        ariaPrefix: 'B M',
        color: bColor,
    },
    {
        id: 'bh',
        filterKey: 'H_b',
        label: 'Feed',
        ariaPrefix: 'B H',
        color: bColorH,
    },
    {
        id: 'pm',
        filterKey: 'M_p',
        label: 'Pump',
        ariaPrefix: 'P M',
        color: pColor,
    },
    {
        id: 'ph',
        filterKey: 'H_p',
        label: 'Pump',
        ariaPrefix: 'P H',
        color: pColorH,
    },
];