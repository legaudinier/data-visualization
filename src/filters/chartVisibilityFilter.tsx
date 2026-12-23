import { useState, useRef, useEffect, useMemo } from 'react';
import { allColor, CHART_OPTIONS } from '../data/constants';
import type { ChartType } from '../data/constants';
import type { DatasetFilterState } from './dataSetFilters';

interface ChartVisibilityFilterProps {
    visibleCharts: Record<ChartType, boolean>;
    selectedFilters: DatasetFilterState;
    onToggleChart: (key: ChartType, label: string) => void;
    onToggleAll: (showAll: boolean) => void;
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
    onToggleAll,
}: ChartVisibilityFilterProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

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
    const hasHiddenCharts = visibleCount < CHART_OPTIONS.length;

    return (
        <div ref={containerRef} style={{ position: 'relative', display: 'inline-block', marginTop: '10px' }}>
            <button
                ref={triggerRef}
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-controls="chart-visibility-menu"
                onClick={() => setIsOpen((prev) => !prev)}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minWidth: '175px',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: isOpen || hasHiddenCharts ? '1px solid #64748b' : '1px solid #cbd5e1',
                    backgroundColor: isOpen ? '#f1f5f9' : '#ffffff',
                    color: 'rgb(71, 85, 105)',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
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
                    id="chart-visibility-menu"
                    role="group"
                    aria-label="Chart visibility options"
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        zIndex: 50,
                        minWidth: '260px',
                        maxHeight: '360px',
                        overflowY: 'auto',
                        padding: '12px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '8px',
                            marginBottom: '10px',
                            paddingBottom: '8px',
                            borderBottom: '1px solid #e2e8f0',
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => onToggleAll(true)}
                            disabled={visibleCount === CHART_OPTIONS.length}
                            style={{
                                flex: 1,
                                padding: '4px 8px',
                                fontSize: '12px',
                                fontWeight: 600,
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                backgroundColor: '#f8fafc',
                                color: 'rgb(71, 85, 105)',
                                cursor: visibleCount === CHART_OPTIONS.length ? 'not-allowed' : 'pointer',
                                opacity: visibleCount === CHART_OPTIONS.length ? 0.5 : 1,
                            }}
                        >
                            Show All
                        </button>
                        <button
                            type="button"
                            onClick={() => onToggleAll(false)}
                            disabled={visibleCount === 0}
                            style={{
                                flex: 1,
                                padding: '4px 8px',
                                fontSize: '12px',
                                fontWeight: 600,
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                backgroundColor: '#f8fafc',
                                color: 'rgb(71, 85, 105)',
                                cursor: visibleCount === 0 ? 'not-allowed' : 'pointer',
                                opacity: visibleCount === 0 ? 0.5 : 1,
                            }}
                        >
                            Hide All
                        </button>
                    </div>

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
