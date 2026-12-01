import React, { useEffect, useRef } from 'react';
import { bColor, pColor, bColorH, pColorH, allColor } from './dataTools';

export type DatasetKey = 'M' | 'M_b' | 'M_p' | 'H' | 'H_b' | 'H_p';
export type DatasetFilterState = Record<DatasetKey, boolean>;
export type DatasetColorMap = Partial<Record<DatasetKey, string>>;

export interface DatasetFiltersProps {
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
    title?: string;
    /** Optional color overrides for any parent or child checkbox */
    colors?: DatasetColorMap;
}

interface ChildOption {
    key: DatasetKey;
    label: string;
    ariaLabel: string;
    accentColor?: string;
}

interface FilterGroup {
    parentKey: DatasetKey;
    parentLabel: string;
    parentAriaLabel: string;
    accentColor: string;
    children: ChildOption[];
}

const filterGroups: FilterGroup[] = [
    {
        parentKey: 'M',
        parentLabel: 'Matilda',
        parentAriaLabel: 'Dataset M (All)',
        accentColor: allColor,
        children: [
            {
                key: 'M_b',
                label: 'Feed',
                ariaLabel: 'Dataset Matilda Feed',
                accentColor: bColor
            },
            {
                key: 'M_p',
                label: 'Pump',
                ariaLabel: 'Dataset Matilda Pump',
                accentColor: pColor, // Optional: specify a distinct child color
            },
        ],
    },
    {
        parentKey: 'H',
        parentLabel: 'Hugo',
        parentAriaLabel: 'Dataset H (All)',
        accentColor: allColor,
        children: [
            {
                key: 'H_b',
                label: 'Feed',
                ariaLabel: 'Dataset Hugo Feed',
                accentColor: bColorH,
            },
            {
                key: 'H_p',
                label: 'Pump',
                ariaLabel: 'Dataset Hugo Pump',
                accentColor: pColorH,
            },
        ],
    },
];

interface NestedCheckboxGroupProps {
    group: FilterGroup;
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
    colors?: DatasetColorMap;
}

const NestedCheckboxGroup: React.FC<NestedCheckboxGroupProps> = ({
    group,
    selected,
    onToggle,
    colors,
}) => {
    const parentRef = useRef<HTMLInputElement>(null);

    const checkedChildrenCount = group.children.filter(
        (child) => selected[child.key]
    ).length;

    const isAllChecked = checkedChildrenCount === group.children.length;
    const isIndeterminate =
        checkedChildrenCount > 0 && checkedChildrenCount < group.children.length;

    useEffect(() => {
        if (parentRef.current) {
            parentRef.current.indeterminate = isIndeterminate;
        }
    }, [isIndeterminate]);

    // Priority: 1. Prop override -> 2. Group default color
    const parentAccentColor = colors?.[group.parentKey] ?? group.accentColor;

    return (
        <fieldset
            style={{
                padding: '10px',
                margin: 0,
                border: 'none',
            }}
        >
            {/* Parent Checkbox */}
            <label
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#1f2937',
                    marginBottom: '8px',
                }}
            >
                <input
                    ref={parentRef}
                    type="checkbox"
                    checked={isAllChecked}
                    aria-checked={isIndeterminate ? 'mixed' : isAllChecked}
                    aria-label={group.parentAriaLabel}
                    onChange={() => onToggle(group.parentKey)}
                    style={{
                        width: '18px',
                        height: '18px',
                        accentColor: parentAccentColor,
                        cursor: 'pointer',
                    }}
                />
                <span>{group.parentLabel}</span>
            </label>

            {/* Child Checkboxes */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    paddingLeft: '28px',
                }}
            >
                {group.children.map((child) => {
                    // Priority: 1. Prop override -> 2. Child config color -> 3. Parent color
                    const childAccentColor =
                        colors?.[child.key] ??
                        child.accentColor ??
                        parentAccentColor;

                    return (
                        <label
                            key={child.key}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                cursor: 'pointer',
                                fontSize: '15px',
                                fontWeight: 500,
                                color: '#374151',
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={selected[child.key]}
                                aria-label={child.ariaLabel}
                                onChange={() => onToggle(child.key)}
                                style={{
                                    width: '16px',
                                    height: '16px',
                                    accentColor: childAccentColor,
                                    cursor: 'pointer',
                                }}
                            />
                            <span>{child.label}</span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
};

export const DatasetFilters = ({
    selected,
    onToggle,
    title = 'Filters',
    colors,
}: DatasetFiltersProps) => {
    return (
        <div>
            <div
                style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'rgb(71, 85, 105)',
                    marginBottom: '6px',
                }}
            >
                {title}
            </div>

            <div style={{ display: 'flex' }}>
                {filterGroups.map((group) => (
                    <NestedCheckboxGroup
                        key={group.parentKey}
                        group={group}
                        selected={selected}
                        onToggle={onToggle}
                        colors={colors}
                    />
                ))}
            </div>
        </div>
    );
};

export default DatasetFilters;
