// src/tabs/AllEventsTab.tsx
import { type ReactNode } from "react";
import { CHART_OPTIONS, modalTitles, type ChartType } from "../data/constants";
import type { DatasetFilterState } from "../filters/dataSetFilters";
import { Scatterplot } from "../charts/scatterplot/Scatterplot";
import { SwimlaneChart } from "../charts/swimLanes/swimlaneChart";
import { ChartLegend } from '../charts/chartLegend'

export type EventDatasetGroup = {
    dataBM: any[];
    dataPM: any[];
    dataBH: any[];
    dataPH: any[];
};

export type AllEventsTabProps = EventDatasetGroup & {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
};

type EventChartKey = Extract<ChartType, "scatterplot" | "swimlane">;

const EVENT_CHART_KEYS: EventChartKey[] = ["scatterplot", "swimlane"];

const EVENT_CHART_RENDERERS: Record<EventChartKey, (datasets: EventDatasetGroup) => ReactNode> = {
    scatterplot: ({ dataBM, dataPM, dataBH, dataPH }) => (
        <Scatterplot
            dataBM={dataBM}
            dataPM={dataPM}
            dataBH={dataBH}
            dataPH={dataPH}
            width={1400}
            height={600}
            circleSize={5}
            hideToolTip={false}
        />
    ),
    swimlane: ({ dataBM, dataPM, dataBH, dataPH }) => (
        <SwimlaneChart
            dataBM={dataBM}
            dataPM={dataPM}
            dataBH={dataBH}
            dataPH={dataPH}
            width={1500}
            height={600}
            scrollable={true}
        />
    ),
};

export const AllEventsTab = ({
    visibleCharts,
    selectedFilters,
    dataBM,
    dataPM,
    dataBH,
    dataPH,
}: AllEventsTabProps) => {
    const datasets: EventDatasetGroup = { dataBM, dataPM, dataBH, dataPH };

    const isAllEmpty =
        dataBM.length === 0 &&
        dataPM.length === 0 &&
        dataBH.length === 0 &&
        dataPH.length === 0;

    const eventOptions = CHART_OPTIONS.filter(
        (option): option is (typeof CHART_OPTIONS)[number] & { key: EventChartKey } =>
            EVENT_CHART_KEYS.includes(option.key as EventChartKey)
    );

    const activeEventCharts = eventOptions.filter((option) => {
        if (!visibleCharts[option.key]) return false;
        if (option.requiredFilter && !selectedFilters[option.requiredFilter]) {
            return false;
        }
        return true;
    });

    if (activeEventCharts.length === 0) {
        return (
            <p style={{ color: "#64748b", padding: "24px 0" }}>
                No event charts are currently visible. Enable Scatterplot or Swimlane in your chart visibility filter.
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
            {activeEventCharts.map((option) => {
                const chartKey = option.key;
                const title = modalTitles[chartKey] ?? option.label;
                const renderChart = EVENT_CHART_RENDERERS[chartKey];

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
                            justifyContent: 'space-between',
                            marginBottom: '10px'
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
                                No event data available for the selected filters.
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
