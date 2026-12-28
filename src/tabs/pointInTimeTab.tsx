import { type ReactNode } from "react";
import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { RadialChart } from "../charts/radialChart/radialChart";
import { MinimizeChartContainer } from "../charts/minimizeChartContainer";
import { ChartLegend, type LegendDatasetKey } from "../charts/chartLegend";

type RadialChartKey = Extract<
    ChartType,
    | "radialChartBM"
    | "radialChartPM"
    | "radialChartPTM"
    | "radialChartBH"
    | "radialChartPH"
    | "radialChartPTH"
>;

export type PointInTimeDatasetGroup = {
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

export type PointInTimeTabProps = PointInTimeDatasetGroup & {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
};

const SUBSET_BY_RADIAL_CHART: Record<RadialChartKey, keyof PointInTimeDatasetGroup> = {
    radialChartBM: "dataBM",
    radialChartPM: "dataPM",
    radialChartPTM: "dataPM",
    radialChartBH: "dataBH",
    radialChartPH: "dataPH",
    radialChartPTH: "dataPH",
};

const RADIAL_LEGEND_KEY_MAP: Record<RadialChartKey, LegendDatasetKey> = {
    radialChartBM: "M_b",
    radialChartPM: "M_p",
    radialChartPTM: "M_p",
    radialChartBH: "H_b",
    radialChartPH: "H_p",
    radialChartPTH: "H_p",
};

const RADIAL_CHART_RENDERERS: Record<
    RadialChartKey,
    (datasets: PointInTimeDatasetGroup, height: number, isMinimized: boolean) => ReactNode
> = {
    radialChartBM: ({ dataBM }, height, isMinimized) => (
        <RadialChart
            width={height}
            height={height}
            data={dataBM}
            radialChartType="BM"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={isMinimized}
        />
    ),
    radialChartPM: ({ dataPM }, height, isMinimized) => (
        <RadialChart
            width={height}
            height={height}
            data={dataPM}
            radialChartType="PM"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={isMinimized}
        />
    ),
    radialChartPTM: ({ dataPM }, height, isMinimized) => (
        <RadialChart
            width={height}
            height={height}
            data={dataPM}
            radialChartType="PTM"
            metricKey="totalP"
            unit="oz"
            hideTooltip={isMinimized}
        />
    ),
    radialChartBH: ({ dataBH }, height, isMinimized) => (
        <RadialChart
            width={height}
            height={height}
            data={dataBH}
            radialChartType="BH"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={isMinimized}
        />
    ),
    radialChartPH: ({ dataPH }, height, isMinimized) => (
        <RadialChart
            width={height}
            height={height}
            data={dataPH}
            radialChartType="PH"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={isMinimized}
        />
    ),
    radialChartPTH: ({ dataPH }, height, isMinimized) => (
        <RadialChart
            width={height}
            height={height}
            data={dataPH}
            radialChartType="PTH"
            metricKey="totalP"
            unit="oz"
            hideTooltip={isMinimized}
        />
    ),
};

const RADIAL_CHARTS: RadialChartKey[] = [
    "radialChartBM",
    "radialChartPM",
    "radialChartPTM",
    "radialChartBH",
    "radialChartPH",
    "radialChartPTH",
];

export const PointInTimeTab = ({
    visibleCharts,
    selectedFilters,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
}: PointInTimeTabProps) => {
    const datasets: PointInTimeDatasetGroup = { dataBM, dataPM, dataBH, dataPH };

    const isChartVisible = (chartKey: RadialChartKey) => {
        if (!visibleCharts[chartKey]) return false;
        const option = CHART_OPTIONS.find((opt) => opt.key === chartKey);
        if (option?.requiredFilter && !selectedFilters[option.requiredFilter]) {
            return false;
        }
        return true;
    };

    const activeCharts = RADIAL_CHARTS.filter(isChartVisible);

    if (activeCharts.length === 0) {
        return (
            <p style={{ color: "#64748b", padding: "24px 0" }}>
                No radial charts are currently visible. Enable a radial chart in your chart or dataset filters.
            </p>
        );
    }

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap",
                gap: "20px",
                alignItems: "flex-start",
                width: "100%",
            }}
        >
            {activeCharts.map((chartKey) => {
                const option = CHART_OPTIONS.find((opt) => opt.key === chartKey);
                const title = modalTitles[chartKey] ?? option?.label ?? chartKey;
                const subsetKey = SUBSET_BY_RADIAL_CHART[chartKey];
                const isEmpty = datasets[subsetKey].length === 0;
                const renderChart = RADIAL_CHART_RENDERERS[chartKey];
                const legendKey = RADIAL_LEGEND_KEY_MAP[chartKey];

                return (
                    <MinimizeChartContainer
                        key={chartKey}
                        title={title}
                        headerRight={<ChartLegend visibleKeys={[legendKey]} />}
                        isEmpty={isEmpty}
                        emptyMessage="No data available for the selected filters."
                        expandedHeight={400}
                        minimizedHeight={0}
                        width="fit-content"
                    >
                        {(height, isMinimized) =>
                            renderChart(datasets, height, isMinimized)
                        }
                    </MinimizeChartContainer>
                );
            })}
        </div>
    );
};
