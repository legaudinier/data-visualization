// src/filters/filterSidebar.tsx
import DatasetFilters, {
    type DatasetFilterState,
    type DatasetKey,
} from './dataSetFilters';
import { ChartVisibilityFilter } from './chartVisibilityFilter';
import { DataRangeFilter } from './dataRangeFilter';
import { TimeRangeFilter } from './timeRangeFilters';
import { allColor, type ChartType } from '../data/constants';

export type FilterSidebarProps = {
    selectedFilters: DatasetFilterState;
    onToggleDataset: (key: DatasetKey) => void;
    visibleCharts: Record<ChartType, boolean>;
    onToggleChart: (key: ChartType, label: string) => void;
    dataMin: number;
    dataMax: number;
    dateRange: [number, number];
    onDateRangeChange: (range: [number, number]) => void;
    timeRange: [number, number];
    onTimeRangeChange: (range: [number, number]) => void;
    onResetAll: () => void;
};

export const FilterSidebar = ({
    selectedFilters,
    onToggleDataset,
    visibleCharts,
    onToggleChart,
    dataMin,
    dataMax,
    dateRange,
    onDateRangeChange,
    timeRange,
    onTimeRangeChange,
    onResetAll,
}: FilterSidebarProps) => {
    const isDefaultState =
        Object.values(selectedFilters).every(Boolean) &&
        Object.values(visibleCharts).every(Boolean) &&
        dateRange[0] === dataMin &&
        dateRange[1] === dataMax &&
        timeRange[0] === 0 &&
        timeRange[1] === 24;

    return (
        <div
            id="floating-filter-panel"
            style={{
                width: '100%',
                boxSizing: 'border-box',
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    paddingBottom: '10px',
                    paddingTop: '10px',
                }}
            >
                <span
                    style={{
                        fontSize: '16px',
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        color: 'rgb(71, 85, 105)',
                    }}
                >
                    Filters
                </span>

                <button
                    type="button"
                    onClick={onResetAll}
                    disabled={isDefaultState}
                    aria-label="Reset all filters"
                    style={{
                        padding: '4px 10px',
                        fontSize: '12px',
                        borderRadius: '6px',
                        border: isDefaultState
                            ? '1px solid rgb(203, 213, 225)'
                            : `1px solid ${allColor}`,
                        backgroundColor: isDefaultState ? 'rgb(248, 250, 252)' : '#ffffff',
                        color: isDefaultState ? 'rgb(148, 163, 184)' : allColor,
                        cursor: isDefaultState ? 'not-allowed' : 'pointer',
                        transition: 'background-color 150ms ease, color 150ms ease, border-color 150ms ease',
                        fontFamily: "Tahoma, Verdana, sans-serif",
                    }}
                >
                    Reset All
                </button>
            </div>

            <DatasetFilters
                selected={selectedFilters}
                onToggle={onToggleDataset}
            />

            <DataRangeFilter
                min={dataMin}
                max={dataMax}
                value={dateRange}
                onRangeChange={onDateRangeChange}
            />

            <TimeRangeFilter
                value={timeRange}
                onRangeChange={onTimeRangeChange}
                step={0.5}
            />

            <ChartVisibilityFilter
                visibleCharts={visibleCharts}
                selectedFilters={selectedFilters}
                onToggleChart={onToggleChart}
            />
        </div>
    );
};
