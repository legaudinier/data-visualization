import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { Heatmap } from "../charts/heatmap/heatmap";
import { MinimizeChartContainer } from "../charts/MinimizeChartContainer";
import { ChartLegend, type LegendDatasetKey } from "../charts/chartLegend";

type HeatmapChartKey = Extract<
    ChartType,
    "bHeatmapM" | "pHeatmapM" | "bHeatmapH" | "pHeatmapH"
>;

export type HeatmapsTabProps = {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
    dateRange: [number, number];
    timeRange: [number, number];
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

const HEATMAP_VERSION_MAP: Record<HeatmapChartKey, "MB" | "MP" | "HB" | "HP"> = {
    bHeatmapM: "MB",
    pHeatmapM: "MP",
    bHeatmapH: "HB",
    pHeatmapH: "HP",
};

const HEATMAP_LEGEND_KEY_MAP: Record<HeatmapChartKey, LegendDatasetKey> = {
    bHeatmapM: "M_b",
    pHeatmapM: "M_p",
    bHeatmapH: "H_b",
    pHeatmapH: "H_p",
};

const HEATMAP_CHARTS: HeatmapChartKey[] = [
    "bHeatmapM",
    "pHeatmapM",
    "bHeatmapH",
    "pHeatmapH",
];

export const HeatmapsTab = ({
    visibleCharts,
    selectedFilters,
    dateRange,
    timeRange,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
}: HeatmapsTabProps) => {
    const datasets: Record<HeatmapChartKey, any[]> = {
        bHeatmapM: dataBM,
        pHeatmapM: dataPM,
        bHeatmapH: dataBH,
        pHeatmapH: dataPH,
    };

    const isChartVisible = (chartKey: HeatmapChartKey) => {
        if (!visibleCharts[chartKey]) return false;
        const option = CHART_OPTIONS.find((opt) => opt.key === chartKey);
        if (option?.requiredFilter && !selectedFilters[option.requiredFilter]) {
            return false;
        }
        return true;
    };

    const activeCharts = HEATMAP_CHARTS.filter(isChartVisible);

    if (activeCharts.length === 0) {
        return (
            <p style={{ color: "#64748b", padding: "24px 0" }}>
                No heatmaps are currently visible. Enable a heatmap in your chart or dataset filters.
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
                const isEmpty = datasets[chartKey].length === 0;
                const legendKey = HEATMAP_LEGEND_KEY_MAP[chartKey];

                return (
                    <MinimizeChartContainer
                        key={chartKey}
                        title={title}
                        headerRight={<ChartLegend visibleKeys={[legendKey]} />}
                        isEmpty={isEmpty}
                        emptyMessage="No data available for the selected filters."
                        expandedHeight={460}
                        minimizedHeight={0}
                        width="fit-content"
                    >
                        {(height, isMinimized) => (
                            <Heatmap
                                width={680}
                                height={height}
                                hideTooltip={isMinimized}
                                heatmapVersion={HEATMAP_VERSION_MAP[chartKey]}
                                dateRange={dateRange}
                                timeRange={timeRange}
                            />
                        )}
                    </MinimizeChartContainer>
                );
            })}
        </div>
    );
};
