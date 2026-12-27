import { useState, useMemo } from 'react';
import { allColor, CHART_OPTIONS } from '../data/constants';
import type { ChartType } from '../data/constants';
import type { DatasetFilterState } from './dataSetFilters';

interface ChartVisibilityFilterProps {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
    onToggleChart: (key: ChartType, label: string) => void;
    defaultOpen?: boolean;
}

type ChartOption = (typeof CHART_OPTIONS)[number];

type GroupKey = 'events' | 'totals' | 'heatmap' | 'pointInTime';

interface ChartGroup {
    id: string;
    title: string;
    items: ChartOption[];
}

const CHART_GROUP_MAP: Record<ChartType, GroupKey> = {
    scatterplot: 'events',
    swimlane: 'events',
    lineChart: 'totals',
    bubble: 'totals',
    bHeatmapM: 'heatmap',
    pHeatmapM: 'heatmap',
    bHeatmapH: 'heatmap',
    pHeatmapH: 'heatmap',
    radialChartBM: 'pointInTime',
    radialChartPM: 'pointInTime',
    radialChartPTM: 'pointInTime',
    radialChartBH: 'pointInTime',
    radialChartPH: 'pointInTime',
    radialChartPTH: 'pointInTime',
};

export function ChartVisibilityFilter({
    visibleCharts,
    selectedFilters,
    onToggleChart,
    defaultOpen = false,
}: ChartVisibilityFilterProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const groupedOptions = useMemo<ChartGroup[]>(() => {
        const groups: Record<GroupKey, ChartGroup> = {
            events: { id: 'events', title: 'Events', items: [] },
            totals: { id: 'totals', title: 'Totals', items: [] },
            heatmap: { id: 'heatmap', title: 'Heatmaps', items: [] },
            pointInTime: { id: 'pointInTime', title: 'Point in Time', items: [] },
        };

        CHART_OPTIONS.forEach((option) => {
            const groupKey = CHART_GROUP_MAP[option.key];
            if (groupKey) {
                groups[groupKey].items.push(option);
            }
        });

        return Object.values(groups).filter((group) => group.items.length > 0);
    }, []);

    const visibleCount = Object.values(visibleCharts).filter(Boolean).length;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            {/* Accordion Toggle Button */}
            <button
                type="button"
                aria-expanded={isOpen}
                aria-controls="chart-visibility-panel"
                onClick={() => setIsOpen((prev) => !prev)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    minWidth: '175px',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '8px 12px',
                    paddingLeft: '0px',
                    backgroundColor: 'transparent',
                    color: 'rgb(71, 85, 105)',
                    fontSize: '16px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
                    border: 'none'
                }}
            >
                <span>
                    Charts ({visibleCount}/{CHART_OPTIONS.length})
                </span>
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                    style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.15s ease',
                    }}
                >
                    <path
                        d="M5 7.5L10 12.5L15 7.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </button>

            {/* Inline Expanding Panel */}
            {isOpen && (
                <div
                    id="chart-visibility-panel"
                    role="group"
                    aria-label="Chart visibility options"
                    style={{
                        padding: '12px',
                        paddingLeft: '0px',
                        backgroundColor: '#ffffff',
                        border: 'none',
                    }}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {groupedOptions.map((group, groupIndex) => (
                            <div
                                key={group.id}
                                role="group"
                                aria-labelledby={`chart-group-${group.id}`}
                                style={{
                                    paddingTop: groupIndex > 0 ? '8px' : 0,
                                    borderTop: groupIndex > 0 ? '1px solid #f1f5f9' : 'none',
                                }}
                            >
                                <div
                                    id={`chart-group-${group.id}`}
                                    style={{
                                        fontSize: '11px',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                        color: allColor,
                                        padding: '0 4px 4px',
                                    }}
                                >
                                    {group.title}
                                </div>

                                {group.items.map(({ key, label, requiredFilter }) => {
                                    const isDatasetDisabled = requiredFilter
                                        ? !selectedFilters[requiredFilter]
                                        : false;

                                    return (
                                        <label
                                            key={key}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                padding: '5px 4px',
                                                borderRadius: '6px',
                                                fontSize: '13px',
                                                color: isDatasetDisabled ? '#94a3b8' : 'rgb(71, 85, 105)',
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={visibleCharts[key]}
                                                onChange={() => onToggleChart(key, label)}
                                                style={{ accentColor: 'rgb(71, 85, 105)', cursor: 'pointer' }}
                                            />
                                            <span>
                                                {label}
                                                {isDatasetDisabled && <em> (dataset off)</em>}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
