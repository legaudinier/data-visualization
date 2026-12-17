import React, { useEffect, useRef, useState } from 'react';
import { bColor, pColor, bColorH, pColorH, allColor } from '../data/constants';

export type DatasetKey = 'M' | 'M_b' | 'M_p' | 'H' | 'H_b' | 'H_p';
export type DatasetFilterState = Record<DatasetKey, boolean>;
export type DatasetColorMap = Partial<Record<DatasetKey, string>>;

export interface DatasetFiltersProps {
    selected: DatasetFilterState;
    onToggle: (key: DatasetKey) => void;
    subtitle?: string;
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
                padding: '12px 18px 14px 14px',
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
    subtitle = 'Dataset',
    colors,
}: DatasetFiltersProps) => {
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

    const childKeys: DatasetKey[] = ['M_b', 'M_p', 'H_b', 'H_p'];
    const activeCount = childKeys.filter((k) => selected[k]).length;

    const getButtonSummary = () => {
        if (activeCount === childKeys.length) return `Datasets (${activeCount}/${childKeys.length})`;
        if (activeCount === 0) return 'None (0/4)';

        const labels: string[] = [];
        if (selected.M_b && selected.M_p) {
            labels.push('M (All)');
        } else {
            if (selected.M_b) labels.push('M: Feed');
            if (selected.M_p) labels.push('M: Pump');
        }
        if (selected.H_b && selected.H_p) {
            labels.push('H (All)');
        } else {
            if (selected.H_b) labels.push('H: Feed');
            if (selected.H_p) labels.push('H: Pump');
        }
        return labels.join(', ');
    };

    return (
        <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
            {/* Toggle Dropdown Button */}
            <button
                ref={triggerRef}
                type="button"
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-controls="dataset-filters-popover"
                onClick={() => setIsOpen((prev) => !prev)}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minWidth: '175px',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: isOpen ? '#f1f5f9' : '#ffffff',
                    color: 'rgb(71, 85, 105)',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: '1px solid rgb(203, 213, 225)',
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
                }}
            >
                <span>{getButtonSummary()}</span>
                <svg
                    width="15"
                    height="15"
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

            {/* Dropdown Popover containing M & H Fieldsets */}
            {isOpen && (
                <div
                    id="dataset-filters-popover"
                    role="group"
                    aria-label={`${subtitle} filter options`}
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        zIndex: 50,
                        display: 'flex',
                        flexDirection: 'row',
                        gap: '12px',
                        padding: '12px',
                        backgroundColor: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.12)',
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
            )}
        </div>
    );
};

export default DatasetFilters;
