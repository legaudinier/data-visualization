// src/tabs/PointInTimeTab.tsx
import { type ReactNode } from "react";
import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { RadialChart } from "../charts/radialChart/radialChart";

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

const RADIAL_CHART_RENDERERS: Record<
    RadialChartKey,
    (datasets: PointInTimeDatasetGroup) => ReactNode
> = {
    radialChartBM: ({ dataBM }) => (
        <RadialChart
            width={440}
            height={360}
            data={dataBM}
            radialChartType="BM"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={false}
        />
    ),
    radialChartPM: ({ dataPM }) => (
        <RadialChart
            width={440}
            height={360}
            data={dataPM}
            radialChartType="PM"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={false}
        />
    ),
    radialChartPTM: ({ dataPM }) => (
        <RadialChart
            width={440}
            height={360}
            data={dataPM}
            radialChartType="PTM"
            metricKey="totalP"
            unit="oz"
            hideTooltip={false}
        />
    ),
    radialChartBH: ({ dataBH }) => (
        <RadialChart
            width={440}
            height={360}
            data={dataBH}
            radialChartType="BH"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={false}
        />
    ),
    radialChartPH: ({ dataPH }) => (
        <RadialChart
            width={440}
            height={360}
            data={dataPH}
            radialChartType="PH"
            metricKey="totals"
            valueDivisor={60}
            unit="min"
            hideTooltip={false}
        />
    ),
    radialChartPTH: ({ dataPH }) => (
        <RadialChart
            width={440}
            height={360}
            data={dataPH}
            radialChartType="PTH"
            metricKey="totalP"
            unit="oz"
            hideTooltip={false}
        />
    ),
};

const POINT_IN_TIME_GROUPS: {
    id: string;
    heading: string;
    charts: RadialChartKey[];
}[] = [
    {
        id: "dataset-m-radial",
        heading: "Dataset M",
        charts: ["radialChartBM", "radialChartPM", "radialChartPTM"],
    },
    {
        id: "dataset-h-radial",
        heading: "Dataset H",
        charts: ["radialChartBH", "radialChartPH", "radialChartPTH"],
    },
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

    const visibleGroups = POINT_IN_TIME_GROUPS.map((group) => ({
        ...group,
        activeCharts: group.charts.filter(isChartVisible),
    })).filter((group) => group.activeCharts.length > 0);

    if (visibleGroups.length === 0) {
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
                            const subsetKey = SUBSET_BY_RADIAL_CHART[chartKey];
                            const isEmpty = datasets[subsetKey].length === 0;
                            const renderChart = RADIAL_CHART_RENDERERS[chartKey];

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
                                                width: 440,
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
                                        <div>{renderChart(datasets)}</div>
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
