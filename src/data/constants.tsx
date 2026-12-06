export type ChartType =
    'scatterplot'
    | 'lineChart'
    | 'barChart'
    | 'bHeatmapM'
    | 'bHeatmapH'
    | 'pHeatmapM'
    | 'bubble'
    | 'pHeatmapH';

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