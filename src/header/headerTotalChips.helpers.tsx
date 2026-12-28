import { bColor, bColorH, pColor, pColorH } from '../data/constants';
import type { DatasetFilterState } from '../filters/dataSetFilters';
import type { MetricBreakdownItem } from './headerTotalChips';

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

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
export const OUNCES_PER_GALLON = 128;

const pluralize = (value: number, singular: string, plural: string) =>
    `${value} ${value === 1 ? singular : plural}`;

const formatCompoundDuration = (
    daysValue: number
): { display: string; aria: string } => {
    const totalMinutes = Math.round(
        daysValue * HOURS_PER_DAY * MINUTES_PER_HOUR
    );

    if (totalMinutes < MINUTES_PER_HOUR) {
        return {
            display: pluralize(totalMinutes, 'min', 'mins'),
            aria: pluralize(totalMinutes, 'minute', 'minutes'),
        };
    }

    const totalHours = Math.floor(totalMinutes / MINUTES_PER_HOUR);

    if (totalHours < HOURS_PER_DAY) {
        const mins = totalMinutes % MINUTES_PER_HOUR;
        const hrPart = pluralize(totalHours, 'hr', 'hrs');
        const ariaHrPart = pluralize(totalHours, 'hour', 'hours');

        if (mins === 0) {
            return { display: hrPart, aria: ariaHrPart };
        }

        return {
            display: `${hrPart} ${pluralize(mins, 'min', 'mins')}`,
            aria: `${ariaHrPart} ${pluralize(mins, 'minute', 'minutes')}`,
        };
    }

    const days = Math.floor(totalHours / HOURS_PER_DAY);
    const hrs = totalHours % HOURS_PER_DAY;
    const dayPart = pluralize(days, 'day', 'days');

    if (hrs === 0) {
        return { display: dayPart, aria: dayPart };
    }

    return {
        display: `${dayPart} ${pluralize(hrs, 'hr', 'hrs')}`,
        aria: `${dayPart} ${pluralize(hrs, 'hour', 'hours')}`,
    };
};

export const buildChipItems = (
    values: SlotValues,
    selectedFilters: DatasetFilterState,
    unitSuffix: string,
    ariaUnit: string
): MetricBreakdownItem[] =>
    CHIP_SLOT_CONFIG.map((slot) => {
        const rawValue = values[slot.id];
        const isDurationMetric =
            ariaUnit.toLowerCase().includes('day') ||
            unitSuffix.trim().toLowerCase().startsWith('d');

        if (isDurationMetric) {
            const { display, aria } = formatCompoundDuration(rawValue);
            return {
                id: slot.id,
                label: slot.label,
                value: display,
                color: slot.color,
                isVisible: Boolean(selectedFilters[slot.filterKey]),
                ariaLabel: `${slot.ariaPrefix}: ${aria}`,
            };
        }

        const isEventsMetric = ariaUnit.toLowerCase().includes('event');
        const isOuncesMetric = ariaUnit.toLowerCase().includes('ounce');
        const formattedValue =
            isEventsMetric || isOuncesMetric
                ? Math.round(rawValue).toString()
                : rawValue.toFixed(1);

        let hoverValue: string | undefined;
        let hoverAriaLabel: string | undefined;

        if (isOuncesMetric && rawValue >= OUNCES_PER_GALLON) {
            const gallons = Math.round(rawValue / OUNCES_PER_GALLON);
            hoverValue = `${gallons} gal`;
            hoverAriaLabel = `${slot.ariaPrefix}: ${gallons} ${gallons === 1 ? 'gallon' : 'gallons'}`;
        }

        return {
            id: slot.id,
            label: slot.label,
            value: `${formattedValue}${unitSuffix}`,
            hoverValue,
            color: slot.color,
            isVisible: Boolean(selectedFilters[slot.filterKey]),
            ariaLabel: `${slot.ariaPrefix}: ${formattedValue} ${ariaUnit}`,
            hoverAriaLabel,
        };
    });
