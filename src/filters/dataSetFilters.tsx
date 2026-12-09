import React, { useEffect, useRef } from 'react';
import { bColor, pColor, bColorH, pColorH, allColor } from '../data/constants';

export type DatasetKey = 'M' | 'M_b' | 'M_p' | 'H' | 'H_b' | 'H_p';
export type DatasetFilterState = Record<DatasetKey, boolean>;
export type DatasetColorMap = Partial<Record<DatasetKey, string>>;

export interface DatasetFiltersProps {
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
    title?: string;
    subtitle?: string;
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
        parentLabel: 'M',
        parentAriaLabel: 'Dataset M (All)',
        accentColor: allColor,
        children: [
            {
                key: 'M_b',
                label: 'Feed',
                ariaLabel: 'Dataset M Feed',
                accentColor: bColor,
            },
            {
                key: 'M_p',
                label: 'Pump',
                ariaLabel: 'Dataset M Pump',
                accentColor: pColor,
            },
        ],
    },
    {
        parentKey: 'H',
        parentLabel: 'H',
        parentAriaLabel: 'Dataset H (All)',
        accentColor: allColor,
        children: [
            {
                key: 'H_b',
                label: 'Feed',
                ariaLabel: 'Dataset H Feed',
                accentColor: bColorH,
            },
            {
                key: 'H_p',
                label: 'Pump',
                ariaLabel: 'Dataset H Pump',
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

    const parentAccentColor = colors?.[group.parentKey] ?? group.accentColor;

    return (
        <fieldset
            style={{
                margin: 0,
                padding: '12px 20px 14px 14px',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                backgroundColor: '#f8fafc',
                minWidth: '124px',
            }}
        >
            {/* Parent Checkbox */}
            <label
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    cursor: 'pointer',
                    fontSize: '15px',
                    fontWeight: 600,
                    color: 'rgb(71, 85, 105)',
                    marginBottom: '10px',
                    userSelect: 'none',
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
                        width: '17px',
                        height: '17px',
                        margin: 0,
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
                    paddingLeft: '24px',
                }}
            >
                {group.children.map((child) => {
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
                                gap: '9px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: 'rgb(71, 85, 105)',
                                userSelect: 'none',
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
                                    margin: 0,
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
    subtitle = 'Dataset',
    colors,
}: DatasetFiltersProps) => {
    return (
        <div>
            {title && (
                <div
                    style={{
                        fontSize: '18px',
                        fontWeight: 700,
                        marginBottom: '10px',
                        textTransform: 'uppercase',
                        color: 'rgb(71, 85, 105)',
                    }}
                >
                    {title}
                </div>
            )}
            <div
                style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'rgb(71, 85, 105)',
                    marginBottom: '10px',
                }}
            >
                {subtitle}
            </div>

            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                }}
            >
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
