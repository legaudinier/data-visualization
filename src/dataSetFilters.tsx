import React, { useEffect, useRef } from 'react';
import { bColor, bColorH } from './dataTools';

export type DatasetKey = 'M' | 'M_b' | 'M_p' | 'H' | 'H_b' | 'H_p';
export type DatasetFilterState = Record<DatasetKey, boolean>;

export interface DatasetFiltersProps {
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
    title?: string;
}

interface ChildOption {
    key: DatasetKey;
    label: string;
    ariaLabel: string;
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
        parentLabel: 'Dataset M',
        parentAriaLabel: 'Dataset M (All)',
        accentColor: bColor,
        children: [
            { key: 'M_b', label: 'B', ariaLabel: 'Dataset M - B' },
            { key: 'M_p', label: 'P', ariaLabel: 'Dataset M - P' },
        ],
    },
    {
        parentKey: 'H',
        parentLabel: 'Dataset H',
        parentAriaLabel: 'Dataset H (All)',
        accentColor: bColorH,
        children: [
            { key: 'H_b', label: 'B', ariaLabel: 'Dataset H - B' },
            { key: 'H_p', label: 'P', ariaLabel: 'Dataset H - P' },
        ],
    },
];

interface NestedCheckboxGroupProps {
    group: FilterGroup;
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
}

const NestedCheckboxGroup: React.FC<NestedCheckboxGroupProps> = ({
    group,
    selected,
    onToggle,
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

    return (
        <fieldset
            style={{
                padding: '10px',
                margin: 0,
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
                        accentColor: group.accentColor,
                        cursor: 'pointer',
                    }}
                />
                <span>{group.parentLabel}</span>
            </label>

            {/* Indented Child Checkboxes */}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    paddingLeft: '28px',
                }}
            >
                {group.children.map((child) => (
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
                                accentColor: group.accentColor,
                                cursor: 'pointer',
                            }}
                        />
                        <span>{child.label}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
};

export const DatasetFilters = ({
    selected,
    onToggle,
    title = 'Filters',
}: DatasetFiltersProps) => {
    return (
        <div
            style={{
                borderRadius: '12px',
                maxWidth: '520px',
                border: '1px solid rgb(226, 232, 240)',
                padding: '16px 20px'
            }}
        >
            <div
                style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'rgb(100, 116, 139)',
                    marginBottom: '6px',
                }}
            >
                {title}
            </div>

            <div
                style={{
                    display: 'flex',
                    gap: '16px',
                }}
            >
                {filterGroups.map((group) => (
                    <NestedCheckboxGroup
                        key={group.parentKey}
                        group={group}
                        selected={selected}
                        onToggle={onToggle}
                    />
                ))}
            </div>
        </div>
    );
};

export default DatasetFilters;
