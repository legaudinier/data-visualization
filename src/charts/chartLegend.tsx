import React from 'react';
import { bColor, pColor, bColorH, pColorH } from '../data/constants';
import type { DatasetFilterState, DatasetKey } from '../filters/dataSetFilters';

export interface LegendItem {
  key: DatasetKey;
  label: string;
  color: string;
}

const LEGEND_ITEMS: LegendItem[] = [
  { key: 'M_b', label: 'M - Feed', color: bColor },
  { key: 'M_p', label: 'M - Pump', color: pColor },
  { key: 'H_b', label: 'H - Feed', color: bColorH },
  { key: 'H_p', label: 'H - Pump', color: pColorH },
];

interface ChartLegendProps {
  /** Optional: pass current filter state to dim or hide inactive series */
  selected?: DatasetFilterState;
  hideInactive?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

export const ChartLegend: React.FC<ChartLegendProps> = ({
  selected,
  hideInactive = false,
  orientation = 'horizontal',
}) => {
  const visibleItems =
    selected && hideInactive
      ? LEGEND_ITEMS.filter((item) => selected[item.key])
      : LEGEND_ITEMS;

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
