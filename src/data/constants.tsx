// src/data/constants.ts
import type { DatasetFilterState } from '../filters/dataSetFilters';

// 1. Colors
export const bColor = '#672be0';
export const pColor = '#004973';
export const pColorH = '#ff9a17';
export const bColorH = '#e62103';
export const allColor = '#0b7028';

// 2. Sub-chart Variant Types
export type HeatmapVersion = 'HB' | 'MB' | 'HP' | 'MP';
export type RadialChartType = 'BM' | 'PM' | 'BH' | 'PH' | 'PTM' | 'PTH';

export type ChartType =
    | 'scatterplot'
    | 'swimlane'
    | 'lineChart'
    // | 'barChart'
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

export interface ChartOption {
    readonly key: ChartType;
    readonly label: string;
    readonly modalTitle: string;
    readonly requiredFilter?: keyof DatasetFilterState;
    readonly noScroll?: boolean;
}

export const CHART_OPTIONS: readonly ChartOption[] = [
    { key: 'scatterplot', label: 'ScatterPlot Chart', modalTitle: 'Scatterplot' },
    { key: 'swimlane', label: 'Swim Lane', modalTitle: 'Swim Lane' },
    { key: 'lineChart', label: 'Line Chart', modalTitle: 'Line Plot' },
    // { key: 'barChart', label: 'Bar Chart', modalTitle: 'Bar Chart' },
    { key: 'bubble', label: 'Bubble Plot Chart', modalTitle: 'Bubble Plot' },
    { key: 'radialChartBM', label: 'M: Radial - Feed Time', modalTitle: 'Radial Chart', requiredFilter: 'M_b', noScroll: true },
    { key: 'radialChartPM', label: 'M: Radial - Pump Time', modalTitle: 'Radial Chart - Time', requiredFilter: 'M_p', noScroll: true },
    { key: 'radialChartBH', label: 'H: Radial - Feed Time', modalTitle: 'Radial Chart', requiredFilter: 'H_b', noScroll: true },
    { key: 'radialChartPH', label: 'H: Radial - Pump Time', modalTitle: 'Radial Chart - Time', requiredFilter: 'H_p', noScroll: true },
    { key: 'radialChartPTM', label: 'M: Radial - Pump Oz', modalTitle: 'Radial Chart - Oz', requiredFilter: 'M_p', noScroll: true },
    { key: 'radialChartPTH', label: 'H: Radial - Pump Oz', modalTitle: 'Radial Chart - Oz', requiredFilter: 'H_p', noScroll: true },
    { key: 'bHeatmapM', label: 'M: Feed - Heatmap', modalTitle: 'HeatMap', requiredFilter: 'M_b', noScroll: true },
    { key: 'bHeatmapH', label: 'H: Feed - Heatmap', modalTitle: 'HeatMap', requiredFilter: 'H_b', noScroll: true },
    { key: 'pHeatmapM', label: 'M: Pump - Heatmap', modalTitle: 'HeatMap', requiredFilter: 'M_p', noScroll: true },
    { key: 'pHeatmapH', label: 'H: Pump - Heatmap', modalTitle: 'HeatMap', requiredFilter: 'H_p', noScroll: true },
];

export const modalTitles = Object.fromEntries(
    CHART_OPTIONS.map((c) => [c.key, c.modalTitle])
) as Record<ChartType, string>;

export const chartsWithoutScroll = new Set<ChartType>(
    CHART_OPTIONS.filter((c) => 'noScroll' in c && c.noScroll).map((c) => c.key)
);

// 3. Chip Slots
export type ChipSlotConfig = {
    id: 'bm' | 'bh' | 'pm' | 'ph';
    filterKey: keyof DatasetFilterState;
    label: string;
    ariaPrefix: string;
    color: string;
};

export const CHIP_SLOT_CONFIG: ChipSlotConfig[] = [
    { id: 'bm', filterKey: 'M_b', label: 'Feed', ariaPrefix: 'B M', color: bColor },
    { id: 'bh', filterKey: 'H_b', label: 'Feed', ariaPrefix: 'B H', color: bColorH },
    { id: 'pm', filterKey: 'M_p', label: 'Pump', ariaPrefix: 'P M', color: pColor },
    { id: 'ph', filterKey: 'H_p', label: 'Pump', ariaPrefix: 'P H', color: pColorH },
];

// 4. Dashboard Tabs & Chart Mappings
export type DashboardTab = 'allCharts' | 'allEvents' | 'allTotals' | 'pointInTime' | 'heatmaps';

export interface TabOption {
    id: DashboardTab;
    label: string;
}

export const DashboardTabs: TabOption[] = [
    { id: 'allEvents', label: 'All Events' },
    { id: 'allTotals', label: 'All Totals' },
    { id: 'pointInTime', label: 'Point in Time' },
    { id: 'heatmaps', label: 'Heatmaps' },
    { id: 'allCharts', label: 'All Charts' },
];

export const chartTabMap: Record<ChartType, Exclude<DashboardTab, 'allCharts'>[]> = {
    scatterplot: ['allEvents'],
    lineChart: ['allTotals'],
    swimlane: ['allEvents'],
    bubble: ['allTotals'],
    radialChartBM: ['pointInTime'],
    radialChartPM: ['pointInTime'],
    radialChartPTM: ['pointInTime'],
    radialChartBH: ['pointInTime'],
    radialChartPH: ['pointInTime'],
    radialChartPTH: ['pointInTime'],
    bHeatmapM: ['heatmaps'],
    pHeatmapM: ['heatmaps'],
    bHeatmapH: ['heatmaps'],
    pHeatmapH: ['heatmaps'],
};
