import { Scatterplot } from '../charts/scatterplot/Scatterplot';
import { LineChart } from '../charts/lineChart/LineChart';
import { BarChart } from '../charts/barChart/barChart';
import { Heatmap } from '../charts/heatmap/Heatmap';
import { BubblePlot } from '../charts/bubblePlot/bubblePlot';
import {
    combinedResultsBM,
    combinedResultsPM,
    combinedResultsBH,
    combinedResultsPH,
    modalTitles,
    type ChartType,
} from '../data/dataTools';
import { Modal } from './modal';
import type { DatasetFilterState } from '../dataSetFilters';

export interface ChartModalProps {
    activeChart: ChartType | '';
    isOpen: boolean;
    onClose: () => void;
    selectedFilters: DatasetFilterState;
    dataBM: typeof combinedResultsBM;
    dataPM: typeof combinedResultsPM;
    dataBH: typeof combinedResultsBH;
    dataPH: typeof combinedResultsPH;
}

export function ChartModal({
    activeChart,
    isOpen,
    onClose,
    selectedFilters,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
}: ChartModalProps) {
    const title = activeChart ? modalTitles[activeChart] ?? '' : '';

    // Use combinedResults when the respective dataset filter is active
    const lineAndBarData = {
        dataBM: dataBM.length === 0 ? [] : dataBM,
        dataPM: dataPM.length === 0 ? [] : dataPM,
        dataBH: dataBH.length === 0 ? [] : dataBH,
        dataPH: dataPH.length === 0 ? [] : dataPH,
    };

    const renderChart = () => {
        switch (activeChart) {
            case 'scatterplot':
                return (
                    <Scatterplot
                        width={20000}
                        height={500}
                        circleSize={10}
                        hideToolTip={false}
                        dataBM={dataBM}
                        dataPM={dataPM}
                        dataBH={dataBH}
                        dataPH={dataPH}
                    />
                );

            case 'p':
                return (
                    <LineChart
                        {...lineAndBarData}
                        width={18000}
                        height={500}
                        circleSize={8}
                        hideToolTip={false}
                    />
                );

            case 'totals':
                return (
                    <BarChart
                        {...lineAndBarData}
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
                        dataToggleM={selectedFilters.M_b}
                        dataToggleH={false}
                        heatmapVersion="b"
                    />
                );

            case 'pHeatmapM':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        dataToggleM={selectedFilters.M_p}
                        dataToggleH={false}
                        heatmapVersion="p"
                    />
                );

            case 'bHeatmapH':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        dataToggleM={false}
                        dataToggleH={selectedFilters.H_b}
                        heatmapVersion="b"
                    />
                );

            case 'pHeatmapH':
                return (
                    <Heatmap
                        width={1000}
                        height={500}
                        hideTooltip={false}
                        dataToggleM={false}
                        dataToggleH={selectedFilters.H_p}
                        heatmapVersion="p"
                    />
                );

            case 'bubble':
                return (
                    <BubblePlot
                        width={10000}
                        height={500}
                        dataBM={dataBM}
                        dataPM={dataPM}
                        dataBH={dataBH}
                        dataPH={dataPH}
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
