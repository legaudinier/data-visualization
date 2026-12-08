import { Scatterplot } from '../charts/scatterplot/Scatterplot';
import { LineChart } from '../charts/lineChart/LineChart';
import { BarChart } from '../charts/barChart/barChart';
import { Heatmap } from '../charts/heatmap/Heatmap';
import { BubblePlot } from '../charts/bubblePlot/bubblePlot';
import { modalTitles, type ChartType } from '../data/constants';
import { Modal } from './modal';
import type { DatasetFilterState } from '../filters/dataSetFilters';

export interface ChartModalProps {
    activeChart: ChartType | '';
    isOpen: boolean;
    onClose: () => void;
    selectedFilters: DatasetFilterState;
    dataBM: any;
    dataPM: any;
    dataBH: any;
    dataPH: any;
    dateRange: any
}

export function ChartModal({
    activeChart,
    isOpen,
    onClose,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
    dateRange
}: ChartModalProps) {
    if (!isOpen) {
        return null;
    }

    const title = activeChart ? modalTitles[activeChart] ?? '' : '';
    const datasets = { dataBM, dataPM, dataBH, dataPH };

    const renderChart = () => {
        switch (activeChart) {
            case 'scatterplot':
                return (
                    <Scatterplot
                        {...datasets}
                        width={20000}
                        height={500}
                        circleSize={10}
                        hideToolTip={false}
                    />
                );

            case 'lineChart':
                return (
                    <LineChart
                        {...datasets}
                        width={18000}
                        height={500}
                        circleSize={8}
                        hideToolTip={false}
                    />
                );

            case 'barChart':
                return (
                    <BarChart
                        {...datasets}
                        width={20000}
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
                        width={15000}
                        height={500}
                        hideData={false}
                    />
                );

            default:
                return null;
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            {renderChart()}
        </Modal>
    );
}
