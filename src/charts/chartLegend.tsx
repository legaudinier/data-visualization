import React from 'react';
import { bColor, pColor, bColorH, pColorH } from '../data/constants';
import type { DatasetFilterState, DatasetKey } from '../filters/dataSetFilters';

export type LegendDatasetKey = Extract<DatasetKey, 'M_b' | 'M_p' | 'H_b' | 'H_p'>;

export interface LegendItem {
  key: LegendDatasetKey;
  label: string;
  color: string;
}

export const ALL_LEGEND_ITEMS: LegendItem[] = [
  { key: 'M_b', label: 'M - Feed', color: bColor },
  { key: 'M_p', label: 'M - Pump', color: pColor },
  { key: 'H_b', label: 'H - Feed', color: bColorH },
  { key: 'H_p', label: 'H - Pump', color: pColorH },
];

interface ChartLegendProps {
  /** Optional: restrict which legend items are eligible to render (defaults to all 4) */
  visibleKeys?: LegendDatasetKey[];
  /** Optional: pass current filter state to dim or hide inactive series */
  selected?: DatasetFilterState;
  hideInactive?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const ChartLegend: React.FC<ChartLegendProps> = ({
  visibleKeys,
  selected,
  hideInactive = false,
  orientation = 'horizontal',
}) => {
  const allowedItems = visibleKeys
    ? ALL_LEGEND_ITEMS.filter((item) => visibleKeys.includes(item.key))
    : ALL_LEGEND_ITEMS;

  const visibleItems =
    selected && hideInactive
      ? allowedItems.filter((item) => selected[item.key])
      : allowedItems;

  if (visibleItems.length === 0) return null;

  return (
    <div
      role="list"
      aria-label="Chart color legend"
      style={{
        display: 'flex',
        flexDirection: orientation === 'vertical' ? 'column' : 'row',
        flexWrap: 'wrap',
        alignItems: orientation === 'vertical' ? 'flex-start' : 'center',
        gap: orientation === 'vertical' ? '8px' : '16px',
        padding: '8px 0px 14px 8px',
        width: 'fit-content',
      }}
    >
      {visibleItems.map((item) => {
        const isActive = selected ? selected[item.key] : true;

        return (
          <div
            key={item.key}
            role="listitem"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: 500,
              color: 'rgb(71, 85, 105)',
              opacity: isActive ? 1 : 0.4,
              transition: 'opacity 150ms ease',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '3px',
                backgroundColor: item.color,
                flexShrink: 0,
              }}
            />
            <span>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export default ChartLegend;
