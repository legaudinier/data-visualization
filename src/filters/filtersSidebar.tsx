// src/filters/filterSidebar.tsx
import DatasetFilters, {
    type DatasetFilterState,
    type DatasetKey,
} from './dataSetFilters';
import { ChartVisibilityFilter } from './chartVisibilityFilter';
import { DataRangeFilter } from './dataRangeFilter';
import { TimeRangeFilter } from './timeRangeFilters';
import { type ChartType } from '../data/constants';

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
}: FilterSidebarProps) => {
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
                    borderBottom: '1px solid #e2e8f0',
                    paddingBottom: '10px',
                }}
            >
                <span
                    style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: 'rgb(71, 85, 105)',
                    }}
                >
                    Filters
                </span>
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
