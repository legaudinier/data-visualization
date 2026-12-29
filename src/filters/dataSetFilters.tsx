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

const checkboxStyles = `
  .dataset-checkbox {
    appearance: none;
    -webkit-appearance: none;
    display: inline-grid;
    place-content: center;
    background-color: #ffffff;
    border: 1.5px solid rgb(148, 163, 184);
    border-radius: 3px;
    box-sizing: border-box;
    transition: background-color 120ms ease, border-color 120ms ease;
  }
  .dataset-checkbox:checked,
  .dataset-checkbox:indeterminate {
    background-color: var(--cb-color);
    border-color: var(--cb-color);
  }
  .dataset-checkbox:checked::after {
    content: "";
    width: 4px;
    height: 8px;
    border: solid #ffffff;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
    margin-bottom: 1.5px;
  }
  .dataset-checkbox:indeterminate::after {
    content: "";
    width: 8px;
    height: 2px;
    background-color: #ffffff;
    border-radius: 1px;
  }
  .dataset-checkbox:focus-visible {
    outline: 2px solid var(--cb-color);
    outline-offset: 2px;
  }
`;

interface NativeCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  ariaLabel: string;
  accentColor: string;
  size?: number;
  onChange: () => void;
}

const NativeCheckbox: React.FC<NativeCheckboxProps> = ({
  checked,
  indeterminate = false,
  ariaLabel,
  accentColor,
  size = 16,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={inputRef}
      type="checkbox"
      className="dataset-checkbox"
      checked={checked}
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      onChange={onChange}
      style={
        {
          width: `${size}px`,
          height: `${size}px`,
          margin: 0,
          cursor: 'pointer',
          flexShrink: 0,
          '--cb-color': accentColor,
        } as React.CSSProperties
      }
    />
  );
};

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
  const checkedChildrenCount = group.children.filter(
    (child) => selected[child.key]
  ).length;

  const isAllChecked = checkedChildrenCount === group.children.length;
  const isIndeterminate =
    checkedChildrenCount > 0 && checkedChildrenCount < group.children.length;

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
          fontSize: '12px',
          color: 'rgb(71, 85, 105)',
          marginBottom: '10px',
          userSelect: 'none',
          fontWeight: 500,
        }}
      >
        <NativeCheckbox
          checked={isAllChecked}
          indeterminate={isIndeterminate}
          ariaLabel={group.parentAriaLabel}
          accentColor={parentAccentColor}
          size={17}
          onChange={() => onToggle(group.parentKey)}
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
                fontSize: '12px',
                fontWeight: 500,
                userSelect: 'none',
              }}
            >
              <NativeCheckbox
                checked={selected[child.key]}
                ariaLabel={child.ariaLabel}
                accentColor={childAccentColor}
                size={16}
                onChange={() => onToggle(child.key)}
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
    <div
      role="group"
      aria-label={`${subtitle} filter options`}
      style={{
        width: '100%',
        fontSize: '14px',
        fontWeight: 500,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: 'rgb(71, 85, 105)',
      }}
    >
      <style>{checkboxStyles}</style>
      {subtitle}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          fontSize: '16px',
          textTransform: 'uppercase',
          color: 'rgb(71, 85, 105)',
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
