import { useMemo } from 'react';
import * as d3 from 'd3';
import { Scatterplot } from '../charts/scatterplot/Scatterplot';
import { LineChart } from '../charts/lineChart/LineChart';
import { BarChart } from '../charts/barChart/barChart';
import { Heatmap } from '../charts/heatmap/Heatmap';
import { BubblePlot } from '../charts/bubblePlot/bubblePlot';
import { RadialChart } from '../charts/radialChart/radialChart'
import { chartsWithoutScroll, modalTitles, type ChartType } from '../data/constants';
import { Modal } from './modal';
import type { DatasetFilterState } from '../filters/dataSetFilters';
import { SwimlaneChart } from '../charts/swimLanes/swimlaneChart';

export interface ChartModalProps {
    activeChart: ChartType | '';
    isOpen: boolean;
    onClose: () => void;
    selectedFilters: DatasetFilterState;
    dataBM: any;
    dataPM: any;
    dataBH: any;
    dataPH: any;
    dateRange: any;
}

const MIN_MODAL_WIDTH = 900;

export function ChartModal({
    activeChart,
    isOpen,
    onClose,
    dataBM = [],
    dataPM = [],
    dataBH = [],
    dataPH = [],
    dateRange,
}: ChartModalProps) {

    const daySpan = useMemo(() => {
        const allData = [...dataBM, ...dataPM, ...dataBH, ...dataPH];
        if (allData.length === 0) return 0;

        const [minDate, maxDate] = d3.extent(allData, (d: any) => Number(d.date));
        if (minDate === undefined || maxDate === undefined) return allData.length;

        return Math.max(1, maxDate - minDate + 1);
    }, [dataBM, dataPM, dataBH, dataPH]);

    if (!isOpen) {
        return null;
    }

    const title = activeChart ? modalTitles[activeChart] ?? '' : '';
    const datasets = { dataBM, dataPM, dataBH, dataPH };

    const getProportionalWidth = (pixelsPerDay: number) => {
        if (daySpan === 0) return MIN_MODAL_WIDTH;
        return Math.max(MIN_MODAL_WIDTH, daySpan * pixelsPerDay);
    };

    const shouldHideScroll = activeChart ? chartsWithoutScroll.has(activeChart) : false

    const renderChart = () => {
        switch (activeChart) {
            case 'scatterplot':
                return (
                    <Scatterplot
                        {...datasets}
                        width={getProportionalWidth(40)}
                        height={500}
                        circleSize={10}
                        hideToolTip={false}
                    />
                );
            case 'swimlane':
                return (
                    <SwimlaneChart
                        {...datasets}
                        width={getProportionalWidth(80)}
                        height={500}
                        scrollable={true}
                    />
                )
            case 'lineChart':
                return (
                    <LineChart
                        {...datasets}
                        width={getProportionalWidth(40)}
                        height={500}
                        circleSize={8}
                        hideToolTip={false}
                    />
                );

            case 'barChart':
                return (
                    <BarChart
                        {...datasets}
                        width={MIN_MODAL_WIDTH}
                        height={500}
                        hideData={false}
                    />
                );

            case 'bHeatmapM':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        heatmapVersion="MB"
                        dateRange={dateRange}
                    />
                );

            case 'pHeatmapM':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        heatmapVersion="MP"
                        dateRange={dateRange}
                    />
                );

            case 'bHeatmapH':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        heatmapVersion="HB"
                        dateRange={dateRange}
                    />
                );

            case 'pHeatmapH':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        heatmapVersion="HP"
                        dateRange={dateRange}
                    />
                );

            case 'bubble':
                return (
                    <BubblePlot
                        {...datasets}
                        width={getProportionalWidth(40)}
                        height={500}
                        hideData={false}
                    />
                );

            case 'radialChartBM':
                return (
                    <RadialChart
                        width={975}
                        height={600}
                        data={dataBM}
                        radialChartType={'BM'}
                        metricKey="totals"
                        valueDivisor={60}
                        unit="min"
                    />
                );
            case 'radialChartPM':
                return (
                    <RadialChart
                        width={975}
                        height={600}
                        data={dataPM}
                        radialChartType={'PM'}
                        metricKey="totals"
                        valueDivisor={60}
                        unit="min"
                    />
                );
            case 'radialChartPTM':
                return (
                    <RadialChart
                        width={975}
                        height={600}
                        data={dataPM}
                        radialChartType={'PTM'}
                        metricKey="totalP"
                        unit="oz"
                    />
                );

            case 'radialChartBH':
                return (
                    <RadialChart
                        width={975}
                        height={600}
                        data={dataBH}
                        radialChartType={'BH'}
                        metricKey="totals"
                        valueDivisor={60}
                        unit="min"
                    />
                );
            case 'radialChartPH':
                return (
                    <RadialChart
                        width={975}
                        height={600}
                        data={dataPH}
                        radialChartType={'PH'}
                        metricKey="totals"
                        valueDivisor={60}
                        unit="min"
                    />
                );
            case 'radialChartPTH':
                return (
                    <RadialChart
                        width={975}
                        height={600}
                        data={dataPH}
                        radialChartType={'PTH'}
                        metricKey="totalP"
                        unit="oz"
                    />
                );
            default:
                return null;
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} hideScroll={shouldHideScroll}>
            {renderChart()}
        </Modal>
    );
}
