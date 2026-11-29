import {
    bColor,
    bColorH,
} from './dataTools'

export type DatasetKey = 'M' | 'M_b' | 'M_p' | 'H' | 'H_b' | 'H_p';
export type DatasetFilterState = Record<DatasetKey, boolean>;
export interface DatasetFiltersProps {
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
    title?: string;
}

interface FilterOption {
    key: DatasetKey;
    label: string;
    variant: 'm' | 'h';
    ariaLabel: string;
}

const mFilter: FilterOption[] = [
    { key: 'M', label: 'All', variant: 'm', ariaLabel: 'Dataset M' },
    { key: 'M_b', label: 'B', variant: 'm', ariaLabel: 'Dataset M - B' },
    { key: 'M_p', label: 'P', variant: 'm', ariaLabel: 'Dataset M - P' },
];

const hFilter: FilterOption[] = [
    { key: 'H', label: 'All', variant: 'h', ariaLabel: 'Dataset H' },
    { key: 'H_b', label: 'B', variant: 'h', ariaLabel: 'Dataset H - B' },
    { key: 'H_p', label: 'P', variant: 'h', ariaLabel: 'Dataset H - P' },
];

export const DatasetFilters = ({ selected, onToggle, title = 'Filters' }: DatasetFiltersProps) => {
    const renderButton = (option: FilterOption) => {
        const isActive = selected[option.key];

        const colors =
            option.variant === 'm'
                ? {
                    text: bColor,
                    activeBg: bColor,
                }
                : {
                    text: bColorH,
                    activeBg: bColorH,
                };

        return (
            <button
                key={option.key}
                type="button"
                aria-pressed={isActive}
                aria-label={option.ariaLabel}
                onClick={() => onToggle(option.key)}
                style={{
                    flex: 1,
                    maxWidth: '50px',
                    height: '46px',
                    borderRadius: '8px',
                    backgroundColor: isActive ? colors.activeBg : '#ffffff',
                    color: isActive ? '#FFFFFF' : colors.activeBg,
                    fontSize: '18px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {option.label}
            </button>
        );
    };

    return (
        <div
            style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                maxWidth: '520px',
            }}
        >
            {title}
            <div
                role="group"
                aria-label="Dataset M filters"
                style={{
                    display: 'flex',
                    gap: '12px',
                    marginBottom: '12px',
                }}
            >
                {mFilter.map(renderButton)}
            </div>

            <div
                role="group"
                aria-label="Dataset H filters"
                style={{
                    display: 'flex',
                    gap: '12px',
                }}
            >
                {hFilter.map(renderButton)}
            </div>
        </div>
    );
};

export default DatasetFilters;
