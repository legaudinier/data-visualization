// src/tabs/AllTotalsTab.tsx
import { type ReactNode } from "react";
import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { LineChart } from "../charts/lineChart/LineChart";
import { BubblePlot } from "../charts/bubblePlot/bubblePlot";
import { ChartLegend } from '../charts/chartLegend'

export type AggregatedDatasetGroup = {
    aggDataBM: any[];
    aggDataPM: any[];
    aggDataBH: any[];
    aggDataPH: any[];
};

export type AllTotalsTabProps = AggregatedDatasetGroup & {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
};

type TotalsChartKey = Extract<ChartType, "lineChart" | "bubble">;

const TOTALS_CHART_KEYS: TotalsChartKey[] = ["lineChart", "bubble"];

const TOTALS_CHART_RENDERERS: Record<TotalsChartKey, (datasets: AggregatedDatasetGroup) => ReactNode> = {
    lineChart: ({ aggDataBM, aggDataPM, aggDataBH, aggDataPH }) => (
        <LineChart
            dataBM={aggDataBM}
            dataPM={aggDataPM}
            dataBH={aggDataBH}
            dataPH={aggDataPH}
            width={1500}
            height={900}
            circleSize={3}
            hideToolTip={false}
        />
    ),
    bubble: ({ aggDataBM, aggDataPM, aggDataBH, aggDataPH }) => (
        <BubblePlot
            dataBM={aggDataBM}
            dataPM={aggDataPM}
            dataBH={aggDataBH}
            dataPH={aggDataPH}
            width={1500}
            height={900}
            hideData={false}
        />
    ),
};

export const AllTotalsTab = ({
    visibleCharts,
    selectedFilters,
    aggDataBM,
    aggDataPM,
    aggDataBH,
    aggDataPH,
}: AllTotalsTabProps) => {
    const datasets: AggregatedDatasetGroup = {
        aggDataBM,
        aggDataPM,
        aggDataBH,
        aggDataPH,
    };

    const isAllEmpty =
        aggDataBM.length === 0 &&
        aggDataPM.length === 0 &&
        aggDataBH.length === 0 &&
        aggDataPH.length === 0;

    const totalsOptions = CHART_OPTIONS.filter(
        (option): option is (typeof CHART_OPTIONS)[number] & { key: TotalsChartKey } =>
            TOTALS_CHART_KEYS.includes(option.key as TotalsChartKey)
    );

    const activeTotalsCharts = totalsOptions.filter((option) => {
        if (!visibleCharts[option.key]) return false;
        if (option.requiredFilter && !selectedFilters[option.requiredFilter]) {
            return false;
        }
        return true;
    });

    if (activeTotalsCharts.length === 0) {
        return (
            <p style={{ color: "#64748b", padding: "24px 0" }}>
                No totals charts are currently visible. Enable Line Chart or Bubble Plot in your chart visibility filter.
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
                width: "100%",
            }}
        >
            {activeTotalsCharts.map((option) => {
                const chartKey = option.key;
                const title = modalTitles[chartKey] ?? option.label;
                const renderChart = TOTALS_CHART_RENDERERS[chartKey];

                return (
                    <section
                        key={chartKey}
                        aria-label={title}
                        className="svgContainer"
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            backgroundColor: "#ffffff",
                            borderRadius: "8px",
                            overflow: "hidden",
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            flexDirection: 'row',
                            justifyContent: 'space-between'
                        }}>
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
                            <ChartLegend selected={selectedFilters} hideInactive={false} />
                        </div>

                        {isAllEmpty ? (
                            <div
                                style={{
                                    padding: "48px 24px",
                                    textAlign: "center",
                                    color: "#64748b",
                                    fontSize: "14px",
                                }}
                            >
                                No aggregated totals data available for the selected filters.
                            </div>
                        ) : (
                            <div>{renderChart(datasets)}</div>
                        )}
                    </section>
                );
            })}
        </div>
    );
};
