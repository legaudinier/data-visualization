import { bColor, bColorH, pColor, pColorH } from '../data/constants';
import type { DatasetFilterState } from '../filters/dataSetFilters';
import type { MetricBreakdownItem } from './headerTotalChips'

export type ChipSlotConfig = {
    id: 'bm' | 'bh' | 'pm' | 'ph';
    filterKey: keyof DatasetFilterState;
    label: string;
    ariaPrefix: string;
    color: string;
};

export type SlotValues = Record<ChipSlotConfig['id'], number>;

export const CHIP_SLOT_CONFIG: ChipSlotConfig[] = [
    {
        id: 'bm',
        filterKey: 'M_b',
        label: 'Feed',
        ariaPrefix: 'B M',
        color: bColor,
    },
    {
        id: 'bh',
        filterKey: 'H_b',
        label: 'Feed',
        ariaPrefix: 'B H',
        color: bColorH,
    },
    {
        id: 'pm',
        filterKey: 'M_p',
        label: 'Pump',
        ariaPrefix: 'P M',
        color: pColor,
    },
    {
        id: 'ph',
        filterKey: 'H_p',
        label: 'Pump',
        ariaPrefix: 'P H',
        color: pColorH,
    },
];

export const buildChipItems = (
    values: SlotValues,
    selectedFilters: DatasetFilterState,
    unitSuffix: string,
    ariaUnit: string
): MetricBreakdownItem[] =>
    CHIP_SLOT_CONFIG.map((slot) => {
        const rawValue = values[slot.id];
            return {
                id: slot.id,
                label: slot.label,
                value: `${rawValue}${unitSuffix}`,
                color: slot.color,
                isVisible: Boolean(selectedFilters[slot.filterKey]),
                ariaLabel: `${slot.ariaPrefix}: ${rawValue} ${ariaUnit}`,
            };
    });
