// src/filters/dataSetFilters.tsx
import React, { useEffect, useRef } from 'react';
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
        label: 'FEED',
        ariaLabel: 'Dataset M Feed',
        accentColor: bColor,
      },
      {
        key: 'M_p',
        label: 'PUMP',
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
        label: 'FEED',
        ariaLabel: 'Dataset H Feed',
        accentColor: bColorH,
      },
      {
        key: 'H_p',
        label: 'PUMP',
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
        padding: '8px 14px',
        paddingLeft: '0px',
        border: 'none',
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
  return (
    <>
      <div
        role="group"
        aria-label={`${subtitle} filter options`}
        style={{
          width: '100%',
          fontSize: "16px",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "rgb(71, 85, 105)",
        }}
      >
        {subtitle}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          fontSize: "16px",
          textTransform: "uppercase",
          color: "rgb(71, 85, 105)",
        }}>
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
    </>
  );
};

export default DatasetFilters;
