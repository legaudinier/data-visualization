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

interface ChartOption {
  key: ChartType;
  label: string;
  requiredFilter?: keyof DatasetFilterState;
}

export const CHART_OPTIONS: ChartOption[] = [
  { key: 'scatterplot', label: 'ScatterPlot Chart' },
  { key: 'lineChart', label: 'Line Chart' },
  { key: 'barChart', label: 'Bar Chart' },
  { key: 'bubble', label: 'Bubble Plot Chart' },
  { key: 'bHeatmapM', label: 'M: Feed - Heatmap', requiredFilter: 'M_b' },
  { key: 'pHeatmapM', label: 'M: Pump - Heatmap', requiredFilter: 'M_p' },
  { key: 'bHeatmapH', label: 'H: Feed - Heatmap', requiredFilter: 'H_b' },
  { key: 'pHeatmapH', label: 'H: Pump - Heatmap', requiredFilter: 'H_p' },
  { key: 'radialChartBM', label: 'M: Radial - Feed Time', requiredFilter: 'M_b' },
  { key: 'radialChartPM', label: 'M: Radial - Pump Time', requiredFilter: 'M_p' },
  { key: 'radialChartPTM', label: 'M: Radial - Pump Oz', requiredFilter: 'M_p' },
  { key: 'radialChartBH', label: 'H: Radial - Feed Time', requiredFilter: 'H_b' },
  { key: 'radialChartPH', label: 'H: Radial - Pump Time', requiredFilter: 'H_p' },
  { key: 'radialChartPTH', label: 'H: Radial - Pump Oz', requiredFilter: 'H_p' },
];

export const chartsWithoutScroll = new Set<ChartType>([
    'barChart',
    'bHeatmapM',
    'pHeatmapM',
    'bHeatmapH',
    'pHeatmapH',
    'radialChartBM',
    'radialChartPM',
    'radialChartPTM',
    'radialChartBH',
    'radialChartPH',
    'radialChartPTH',
]);