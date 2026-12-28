// src/filters/chartVisibilityFilter.tsx
import { useState, useMemo, type CSSProperties } from 'react';
import {
    allColor,
    CHART_OPTIONS,
    chartTabMap,
    DashboardTabs,
    type ChartType,
    type DashboardTab,
} from '../data/constants';
import type { DatasetFilterState } from './dataSetFilters';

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

const styles = {
    toggleButton: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        width: '100%',
        minWidth: '175px',
        padding: '8px 12px 8px 0',
        backgroundColor: 'transparent',
        border: 'none',
        color: 'rgb(71, 85, 105)',
        fontFamily: 'Tahoma, Verdana, sans-serif',
        fontSize: '14px',
        fontWeight: 600,
        textTransform: 'uppercase',
        cursor: 'pointer',
    } satisfies CSSProperties,
    panel: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        padding: '12px 12px 12px 0',
        backgroundColor: '#ffffff',
    } satisfies CSSProperties,
    groupHeading: {
        fontSize: '12px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: allColor,
        padding: '0 4px 4px',
    } satisfies CSSProperties,
    optionLabel: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px 4px',
        borderRadius: '6px',
        fontSize: '13px',
        cursor: 'pointer',
        userSelect: 'none',
    } satisfies CSSProperties,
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
            DashboardTabs.filter((tab): tab is { id: GroupTab; label: string } => tab.id !== 'allCharts')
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
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <button
                type="button"
                aria-expanded={isOpen}
                aria-controls="chart-visibility-panel"
                onClick={() => setIsOpen((prev) => !prev)}
                style={styles.toggleButton}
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

            {isOpen && (
                <div
                    id="chart-visibility-panel"
                    role="group"
                    aria-label="Chart visibility options"
                    style={styles.panel}
                >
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
                            <div id={`chart-group-${group.id}`} style={styles.groupHeading}>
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
                                            ...styles.optionLabel,
                                            color: isDatasetDisabled ? '#94a3b8' : 'rgb(71, 85, 105)',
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
            )}
        </div>
    );
}
