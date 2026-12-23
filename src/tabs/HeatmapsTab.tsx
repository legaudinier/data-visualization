// src/tabs/HeatmapsTab.tsx
import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { Heatmap } from "../charts/heatmap/Heatmap";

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

const HEATMAP_GROUPS: {
    id: string;
    heading: string;
    charts: HeatmapChartKey[];
}[] = [
    {
        id: "dataset-m-heatmaps",
        heading: "Dataset M",
        charts: ["bHeatmapM", "pHeatmapM"],
    },
    {
        id: "dataset-h-heatmaps",
        heading: "Dataset H",
        charts: ["bHeatmapH", "pHeatmapH"],
    },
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

    const visibleGroups = HEATMAP_GROUPS.map((group) => ({
        ...group,
        activeCharts: group.charts.filter(isChartVisible),
    })).filter((group) => group.activeCharts.length > 0);

    if (visibleGroups.length === 0) {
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
                flexDirection: "column",
                gap: "28px",
                width: "100%",
            }}
        >
            {visibleGroups.map((group) => (
                <section key={group.id} aria-labelledby={`${group.id}-heading`}>
                    <h2
                        id={`${group.id}-heading`}
                        style={{
                            margin: "0 0 12px",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#0f172a",
                        }}
                    >
                        {group.heading}
                    </h2>

                    <div
                        style={{
                            display: "flex",
                            flexDirection: "row",
                            flexWrap: "wrap",
                            gap: "20px",
                        }}
                    >
                        {group.activeCharts.map((chartKey) => {
                            const option = CHART_OPTIONS.find((opt) => opt.key === chartKey);
                            const title = modalTitles[chartKey] ?? option?.label ?? chartKey;
                            const isEmpty = datasets[chartKey].length === 0;

                            return (
                                <div
                                    key={chartKey}
                                    className="svgContainer"
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        backgroundColor: "#ffffff",
                                        borderRadius: "8px",
                                        overflow: "hidden",
                                    }}
                                >
                                    <div
                                        style={{
                                            padding: "12px 16px 4px",
                                            fontSize: "15px",
                                            fontWeight: 600,
                                            color: "rgb(71, 85, 105)",
                                            textTransform: "uppercase",
                                            textAlign: "center",
                                        }}
                                    >
                                        {title}
                                    </div>

                                    {isEmpty ? (
                                        <div
                                            style={{
                                                width: 680,
                                                height: 360,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                color: "#64748b",
                                                fontSize: "14px",
                                            }}
                                        >
                                            No data available for the selected filters.
                                        </div>
                                    ) : (
                                        <Heatmap
                                            width={680}
                                            height={460}
                                            hideTooltip={false}
                                            heatmapVersion={HEATMAP_VERSION_MAP[chartKey]}
                                            dateRange={dateRange}
                                            timeRange={timeRange}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            ))}
        </div>
    );
};
