import { useState, useMemo, type CSSProperties } from 'react';
import {
    allColor,
    bColor,
    pColor,
    bColorH,
    pColorH,
    CHART_OPTIONS,
    chartTabMap,
    DashboardTabs,
    type ChartType,
    type DashboardTab,
} from '../data/constants';
import type { DatasetFilterState, DatasetKey } from './dataSetFilters';
import '../filters/chartVisibilityFilter.css';

interface ChartVisibilityFilterProps {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
    onToggleChart: (key: ChartType, label: string) => void;
    defaultOpen?: boolean;
}

type GroupTab = Exclude<DashboardTab, 'allCharts'>;

const GROUP_TITLES: Record<GroupTab, string> = {
    allEvents: 'Events',
    allTotals: 'Totals',
    pointInTime: 'Point in Time',
    heatmaps: 'Heatmaps',
};

const DATASET_CHECKBOX_COLORS: Partial<Record<DatasetKey, string>> = {
    M: allColor,
    M_b: bColor,
    M_p: pColor,
    H: allColor,
    H_b: bColorH,
    H_p: pColorH,
};

export function ChartVisibilityFilter({
    visibleCharts,
    selectedFilters,
    onToggleChart,
    defaultOpen = false,
}: ChartVisibilityFilterProps) {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    const groupedOptions = useMemo(
        () =>
            DashboardTabs.filter(
                (tab): tab is { id: GroupTab; label: string } => tab.id !== 'allCharts'
            )
                .map((tab) => ({
                    id: tab.id,
                    title: GROUP_TITLES[tab.id],
                    items: CHART_OPTIONS.filter((opt) => chartTabMap[opt.key]?.includes(tab.id)),
                }))
                .filter((group) => group.items.length > 0),
        []
    );

    const visibleCount = Object.values(visibleCharts).filter(Boolean).length;

    return (
        <div
            className="chart-visibility-filter"
            style={{ '--accent-color': allColor } as CSSProperties}
        >
            <button
                type="button"
                aria-expanded={isOpen}
                aria-controls="chart-visibility-panel"
                onClick={() => setIsOpen((prev) => !prev)}
                className="chart-visibility-toggle"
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
                    className={`chart-visibility-chevron${isOpen ? ' is-open' : ''}`}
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

            {isOpen && (
                <div
                    id="chart-visibility-panel"
                    role="group"
                    aria-label="Chart visibility options"
                    className="chart-visibility-panel"
                >
                    {groupedOptions.map((group) => (
                        <div
                            key={group.id}
                            role="group"
                            aria-labelledby={`chart-group-${group.id}`}
                            className="chart-visibility-group"
                        >
                            <div
                                id={`chart-group-${group.id}`}
                                className="chart-visibility-group-heading"
                            >
                                {group.title}
                            </div>

                            {group.items.map(({ key, label, requiredFilter }) => {
                                const isDatasetDisabled = requiredFilter
                                    ? !selectedFilters[requiredFilter]
                                    : false;

                                const checkboxColor = requiredFilter
                                    ? DATASET_CHECKBOX_COLORS[requiredFilter] ?? allColor
                                    : allColor;

                                return (
                                    <label
                                        key={key}
                                        className={`chart-visibility-option${
                                            isDatasetDisabled ? ' is-disabled' : ''
                                        }`}
                                        style={{ '--checkbox-color': checkboxColor } as CSSProperties}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={visibleCharts[key]}
                                            onChange={() => onToggleChart(key, label)}
                                            className="chart-visibility-checkbox"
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
            )}
        </div>
    );
}
