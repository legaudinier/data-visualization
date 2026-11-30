import { allDataSets } from './orderedData';

export type ChartType =
  | 'scatterplot'
  | 'p'
  | 'totals'
  | 'bHeatmap'
  | 'bubble'
  | 'pHeatmap';

export const modalTitles: Record<ChartType, string> = {
  scatterplot: 'Daily Scatterplot',
  p: 'Daily Line Plot',
  totals: 'Bar Chart Totals',
  bHeatmap: 'HeatMap - B Data',
  bubble: 'Bubble Plot',
  pHeatmap: 'HeatMap - P Data',
};

export const bColor = '#672be0';
export const pColor = '#52b1e8';
export const pColorH = '#fda532';
export const bColorH = '#d84832';
export const allColor = '#0b7028';

const filterData = (data: any[], eventName: string, dataSet: string) =>
  data.filter((item) => item.event === eventName && item.dataSet === dataSet);

export const allDataBM = filterData(allDataSets, 'B', 'M');
export const allDataPM = filterData(allDataSets, 'P', 'M');
export const allDataBH = filterData(allDataSets, 'B', 'H');
export const allDataPH = filterData(allDataSets, 'P', 'H');

const calculateAllTotals = (data: any[], dataSet: string) =>
  data.reduce((acc: Record<string, any>, item: any) => {
    if (item.dataSet !== dataSet) return acc;

    const key = item.event;
    if (!acc[key]) {
      acc[key] = { date: key, dataSet, totals: 0, event: item.event };
    }
    acc[key].totals += item.totals;
    return acc;
  }, {});

export const allTotalsArrayM: any[] = Object.values(calculateAllTotals(allDataSets, 'M'));
export const allTotalsArrayH: any[] = Object.values(calculateAllTotals(allDataSets, 'H'));

// 3. Group items by date while preserving dataSet
const groupByDate = (
  data: any[],
  totalsKey: 'totals' | 'pTotals',
  eventKey: 'event' | 'pEvent'
) =>
  data.reduce((acc: Record<string, any>, item: any) => {
    const key = item.date;
    if (!acc[key]) {
      acc[key] = {
        date: key,
        dataSet: item.dataSet,
        [totalsKey]: 0,
        [eventKey]: item.event,
      };
    }
    acc[key][totalsKey] += item.totals;
    return acc;
  }, {});

export const combinedMapBM = groupByDate(allDataBM, 'totals', 'event');
export const combinedMapBH = groupByDate(allDataBH, 'totals', 'event');
const combinedMapPM = groupByDate(allDataPM, 'pTotals', 'pEvent');
const combinedMapPH = groupByDate(allDataPH, 'pTotals', 'pEvent');

export const resultBM = Object.values(combinedMapBM);
export const resultPM = Object.values(combinedMapPM);
export const resultBH = Object.values(combinedMapBH);
export const resultPH = Object.values(combinedMapPH);

// 4. Merge grouped result arrays by date
const mergeResultsByDate = (...arrays: any[][]) =>
  Object.values(
    arrays.flat().reduce((acc: Record<string, any>, item: any) => {
      const key = item.date;
      acc[key] = acc[key] ? { ...acc[key], ...item } : { ...item };
      return acc;
    }, {})
  );

export const combinedResultsM = mergeResultsByDate(resultBM, resultPM);
export const combinedResultsH = mergeResultsByDate(resultBH, resultPH);
export const combinedResultsBM = mergeResultsByDate(resultBM);
export const combinedResultsPM = mergeResultsByDate(resultPM);
export const combinedResultsBH = mergeResultsByDate(resultBH);
export const combinedResultsPH = mergeResultsByDate(resultPH);

// 5. Build heatmap grid arrays
type HeatmapDataType = { x: number; y: number; value: number }[];

const buildHeatmapData = (
  cols: number,
  rows: number,
  sourceMap: Record<string, any>,
  valueKey: 'totals' | 'pTotals',
  startIndex = 0
): HeatmapDataType => {
  const grid: HeatmapDataType = [];

  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      grid.push({ x, y, value: 0 });
    }
  }

  for (let z = startIndex; z < grid.length; z++) {
    grid[z].value = sourceMap[z]?.[valueKey] ?? 0;
  }

  return grid;
};

export const HeatmapDataB = buildHeatmapData(22, 31, combinedMapBM, 'totals', 25);
export const HeatmapDataBH = buildHeatmapData(22, 31, combinedMapBH, 'totals', 0);
export const HeatmapDataP = buildHeatmapData(12, 30, combinedMapPM, 'pTotals', 25);
export const HeatmapDataPH = buildHeatmapData(12, 30, combinedMapPH, 'pTotals', 0);
