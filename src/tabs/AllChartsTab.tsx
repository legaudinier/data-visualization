// AllChartsTab.tsx
import { useState, type MouseEvent, type ReactNode } from "react";
import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { Scatterplot } from "../charts/scatterplot/Scatterplot";
import { LineChart } from "../charts/lineChart/LineChart";
import { Heatmap } from "../charts/heatmap/Heatmap";
import { BubblePlot } from "../charts/bubblePlot/bubblePlot";
import { RadialChart } from "../charts/radialChart/radialChart";
import { SwimlaneChart } from "../charts/swimLanes/swimlaneChart";

export type ChartDatasetGroup = {
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

type RenderContext = ChartDatasetGroup & {
    aggDataBM: any[];
    aggDataPM: any[];
    aggDataBH: any[];
    aggDataPH: any[];
    dateRange: [number, number];
    timeRange: [number, number];
};

const SUBSET_BY_CHART: Partial<Record<ChartType, keyof ChartDatasetGroup>> = {
    bHeatmapM: "dataBM",
    pHeatmapM: "dataPM",
    bHeatmapH: "dataBH",
    pHeatmapH: "dataPH",
    radialChartBM: "dataBM",
    radialChartPM: "dataPM",
    radialChartPTM: "dataPM",
    radialChartBH: "dataBH",
    radialChartPH: "dataPH",
    radialChartPTH: "dataPH",
};

const PREVIEW_CHART_RENDERERS: Record<ChartType, (ctx: RenderContext) => ReactNode> = {
    // Individual event datasets
    scatterplot: ({ dataBM, dataPM, dataBH, dataPH }) => (
        <Scatterplot dataBM={dataBM} dataPM={dataPM} dataBH={dataBH} dataPH={dataPH} width={375} height={315} circleSize={1} hideToolTip={true} />
    ),
    swimlane: ({ dataBM, dataPM, dataBH, dataPH }) => (
        <SwimlaneChart dataBM={dataBM} dataPM={dataPM} dataBH={dataBH} dataPH={dataPH} width={375} height={270} scrollable={false} hideToolTip={true} />
    ),
    radialChartBM: ({ dataBM }) => (
        <RadialChart width={375} height={300} data={dataBM} radialChartType="BM" metricKey="totals" valueDivisor={60} unit="min" hideTooltip={true} />
    ),
    radialChartPM: ({ dataPM }) => (
        <RadialChart width={375} height={300} data={dataPM} radialChartType="PM" metricKey="totals" valueDivisor={60} unit="min" hideTooltip={true} />
    ),
    radialChartPTM: ({ dataPM }) => (
        <RadialChart width={375} height={300} data={dataPM} radialChartType="PTM" metricKey="totalP" unit="oz" hideTooltip={true} />
    ),
    radialChartBH: ({ dataBH }) => (
        <RadialChart width={375} height={300} data={dataBH} radialChartType="BH" metricKey="totals" valueDivisor={60} unit="min" hideTooltip={true} />
    ),
    radialChartPH: ({ dataPH }) => (
        <RadialChart width={375} height={300} data={dataPH} radialChartType="PH" metricKey="totals" valueDivisor={60} unit="min" hideTooltip={true} />
    ),
    radialChartPTH: ({ dataPH }) => (
        <RadialChart width={375} height={300} data={dataPH} radialChartType="PTH" metricKey="totalP" unit="oz" hideTooltip={true} />
    ),

    // Aggregated datasets
    lineChart: ({ aggDataBM, aggDataPM, aggDataBH, aggDataPH }) => (
        <LineChart dataBM={aggDataBM} dataPM={aggDataPM} dataBH={aggDataBH} dataPH={aggDataPH} width={375} height={300} circleSize={1} hideToolTip={true} />
    ),
    bubble: ({ aggDataBM, aggDataPM, aggDataBH, aggDataPH }) => (
        <BubblePlot dataBM={aggDataBM} dataPM={aggDataPM} dataBH={aggDataBH} dataPH={aggDataPH} width={375} height={300} hideData={true} />
    ),

    // Self-contained heatmaps
    bHeatmapM: ({ dateRange, timeRange }) => (
        <Heatmap width={375} height={300} hideTooltip={true} heatmapVersion="MB" dateRange={dateRange} timeRange={timeRange} />
    ),
    pHeatmapM: ({ dateRange, timeRange }) => (
        <Heatmap width={375} height={300} hideTooltip={true} heatmapVersion="MP" dateRange={dateRange} timeRange={timeRange} />
    ),
    bHeatmapH: ({ dateRange, timeRange }) => (
        <Heatmap width={375} height={300} hideTooltip={true} heatmapVersion="HB" dateRange={dateRange} timeRange={timeRange} />
    ),
    pHeatmapH: ({ dateRange, timeRange }) => (
        <Heatmap width={375} height={300} hideTooltip={true} heatmapVersion="HP" dateRange={dateRange} timeRange={timeRange} />
    ),
};

export type AllChartsTabProps = RenderContext & {
    onOpenChart: (chartKey: ChartType, e: MouseEvent<HTMLButtonElement>) => void;
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
};

export const AllChartsTab = ({
    onOpenChart,
    visibleCharts,
    selectedFilters,
    dateRange,
    timeRange,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
    aggDataBM,
    aggDataPM,
    aggDataBH,
    aggDataPH,
}: AllChartsTabProps) => {
    const [hoveredChart, setHoveredChart] = useState<ChartType | null>(null);

    const datasets: ChartDatasetGroup = { dataBM, dataPM, dataBH, dataPH };
    const isAllEmpty =
        dataBM.length === 0 &&
        dataPM.length === 0 &&
        dataBH.length === 0 &&
        dataPH.length === 0;

    return (
        <>
            {CHART_OPTIONS.map((option) => {
                const chartKey = option.key;

                if (!visibleCharts[chartKey]) return null;
                if (option.requiredFilter && !selectedFilters[option.requiredFilter]) {
                    return null;
                }

                const subsetKey = SUBSET_BY_CHART[chartKey];
                const isEmpty = subsetKey
                    ? datasets[subsetKey].length === 0
                    : isAllEmpty;

                const title = modalTitles[chartKey] ?? option.label;
                const isHovered = hoveredChart === chartKey;
                const renderChart = PREVIEW_CHART_RENDERERS[chartKey];

                if (!renderChart) return null;

                return (
                    <button
                        key={chartKey}
                        type="button"
                        disabled={isEmpty}
                        onClick={(e) => {
                            if (!isEmpty) {
                                onOpenChart(chartKey, e);
                            }
                        }}
                        onMouseEnter={() => {
                            if (!isEmpty) setHoveredChart(chartKey);
                        }}
                        onMouseLeave={() => setHoveredChart(null)}
                        onFocus={() => {
                            if (!isEmpty) setHoveredChart(chartKey);
                        }}
                        onBlur={() => setHoveredChart(null)}
                        aria-label={isEmpty ? `${title} (No data available)` : `Expand ${title} in full view`}
                        className="svgContainer"
                        style={{
                            position: "relative",
                            display: "inline-flex",
                            flexDirection: "column",
                            padding: 0,
                            background: "none",
                            textAlign: "left",
                            cursor: isEmpty ? "default" : "pointer",
                            border: "none",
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

                        <div aria-hidden="true">
                            {renderChart({
                                dataBM,
                                dataPM,
                                dataBH,
                                dataPH,
                                aggDataBM,
                                aggDataPM,
                                aggDataBH,
                                aggDataPH,
                                dateRange,
                                timeRange,
                            })}
                        </div>

                        {!isEmpty && (
                            <div
                                aria-hidden="true"
                                style={{
                                    position: "absolute",
                                    inset: 0,
                                    backgroundColor: "rgba(31, 41, 55, 0.55)",
                                    opacity: isHovered ? 1 : 0,
                                    transition: "opacity 160ms ease-in-out",
                                    pointerEvents: "none",
                                }}
                            />
                        )}
                    </button>
                );
            })}
        </>
    );
};
