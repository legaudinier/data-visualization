import { useState, type CSSProperties, type ReactNode } from 'react';
import { OUNCES_PER_GALLON } from './headerTotalChips.helpers';

export type MetricBreakdownItem = {
    id: string;
    label: string;
    value: string | number;
    hoverValue?: string | number;
    color: string;
    isVisible: boolean;
    ariaLabel: string;
    hoverAriaLabel?: string;
};

type HeaderTotalChipsProps = {
    title: string;
    value: ReactNode;
    unit?: string;
    accentColor: string;
    breakdownAriaLabel: string;
    items: MetricBreakdownItem[];
};

const badgeStyle: CSSProperties = {
    padding: '3px 8px',
    borderRadius: '6px',
    backgroundColor: '#ffffff',
};

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;

const pluralize = (value: number, singular: string, plural: string) =>
    `${value} ${value === 1 ? singular : plural}`;

const formatCompoundDuration = (daysValue: number): string => {
    const totalMinutes = Math.round(
        daysValue * HOURS_PER_DAY * MINUTES_PER_HOUR
    );

    if (totalMinutes < MINUTES_PER_HOUR) {
        return pluralize(totalMinutes, 'min', 'mins');
    }

    const totalHours = Math.floor(totalMinutes / MINUTES_PER_HOUR);

    if (totalHours < HOURS_PER_DAY) {
        const mins = totalMinutes % MINUTES_PER_HOUR;
        const hrPart = pluralize(totalHours, 'hr', 'hrs');

        if (mins === 0) {
            return hrPart;
        }

        return `${hrPart} ${pluralize(mins, 'min', 'mins')}`;
    }

    const days = Math.floor(totalHours / HOURS_PER_DAY);
    const hrs = totalHours % HOURS_PER_DAY;
    const dayPart = pluralize(days, 'day', 'days');

    if (hrs === 0) {
        return dayPart;
    }

    return `${dayPart} ${pluralize(hrs, 'hr', 'hrs')}`;
};

export const HeaderTotalChips = ({
    title,
    value,
    unit,
    accentColor,
    breakdownAriaLabel,
    items,
}: HeaderTotalChipsProps) => {
    const [isHeaderHovered, setIsHeaderHovered] = useState(false);
    const [hoveredChipId, setHoveredChipId] = useState<string | null>(null);

    const isDuration = title === 'Duration';
    const isEvents = title === 'Events';
    const isOunces = title === 'Ounces';

    const numericValue =
        typeof value === 'number'
            ? value
            : typeof value === 'string' && value.trim() !== ''
              ? Number(value)
              : NaN;

    const canShowHeaderGallons =
        isOunces && !Number.isNaN(numericValue) && numericValue >= OUNCES_PER_GALLON;

    let displayValue: ReactNode = value;
    let displayUnit: string | undefined = unit;

    if (!Number.isNaN(numericValue)) {
        if (isDuration) {
            displayValue = formatCompoundDuration(numericValue);
            displayUnit = undefined;
        } else if (isEvents) {
            displayValue = Math.round(numericValue);
        } else if (canShowHeaderGallons && isHeaderHovered) {
            const gallons = numericValue / OUNCES_PER_GALLON;
            displayValue = gallons.toFixed(1);
            displayUnit = Number(gallons.toFixed(1)) === 1 ? 'gallon' : 'gallons';
        } else {
            displayValue = numericValue.toFixed(1);
        }
    }

    return (
        <div className="header-metric-card" style={{ width: '100%', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <h2
                    style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'rgb(71, 85, 105)',
                        marginTop: 0,
                    }}
                >
                    {title}
                </h2>
                <p
                    onMouseEnter={() => canShowHeaderGallons && setIsHeaderHovered(true)}
                    onMouseLeave={() => setIsHeaderHovered(false)}
                    title={
                        canShowHeaderGallons
                            ? `${(numericValue / OUNCES_PER_GALLON).toFixed(1)} gallons`
                            : undefined
                    }
                    style={{
                        margin: '0 0 12px 0',
                        fontSize: '16px',
                        fontWeight: 600,
                        color: accentColor,
                        cursor: canShowHeaderGallons ? 'pointer' : 'default',
                    }}
                >
                    {displayValue}
                    {displayUnit ? ` ${displayUnit}` : ''}
                </p>
            </div>

            <ul
                aria-label={breakdownAriaLabel}
                style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                }}
            >
                {items.map((item) => {
                    const isEmptyOuncePlaceholder =
                        (item.id === 'bm' || item.id === 'bh') && unit === 'ounces';
                    const hasHoverGallons = item.isVisible && Boolean(item.hoverValue);
                    const isHovered = hoveredChipId === item.id && hasHoverGallons;

                    const activeValue = isHovered ? item.hoverValue : item.value;
                    const activeAria =
                        isHovered && item.hoverAriaLabel
                            ? item.hoverAriaLabel
                            : item.ariaLabel;

                    return isEmptyOuncePlaceholder ? (
                        <li
                            key={item.id}
                            aria-label={item.ariaLabel}
                            style={{
                                ...badgeStyle,
                                color: item.color,
                            }}
                        >
                            &nbsp;
                        </li>
                    ) : (
                        <li
                            key={item.id}
                            aria-label={activeAria}
                            onMouseEnter={() =>
                                hasHoverGallons && setHoveredChipId(item.id)
                            }
                            onMouseLeave={() => setHoveredChipId(null)}
                            style={{
                                ...badgeStyle,
                                border: item.isVisible
                                    ? `1px solid ${item.color}`
                                    : 'none',
                                color: item.color,
                                cursor: hasHoverGallons ? 'pointer' : 'default',
                            }}
                        >
                            {item.isVisible && `${item.label}: ${activeValue}`}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};
