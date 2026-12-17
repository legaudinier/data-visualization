import type { CSSProperties, ReactNode } from 'react';

export type MetricBreakdownItem = {
    id: string;
    label: string;
    value: string | number;
    color: string;
    isVisible: boolean;
    ariaLabel: string;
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

export const HeaderTotalChips = ({
    title,
    value,
    unit,
    accentColor,
    breakdownAriaLabel,
    items
}: HeaderTotalChipsProps) => {

    return (
        <div className="header-metric-card">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                <h2
                    style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'rgb(71, 85, 105)'
                    }}
                >
                    {title}
                </h2>
                <p
                    style={{
                        margin: '5px 0 12px 0',
                        fontSize: '16px',
                        fontWeight: 600,
                        color: accentColor,
                    }}
                >
                   {value} {unit}
                </p>
            </div>

            <ul
                aria-label={breakdownAriaLabel}
                style={{
                    listStyle: 'none',
                    margin: 0,
                    padding: 0,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 600,
                }}
            >
                {items.map((item) => (
                    <>
                        {((item.id === 'bm' || item.id === 'bh') && unit === 'ounces') ?
                            <li
                                key={item.id}
                                aria-label={item.ariaLabel}
                                style={{
                                    ...badgeStyle,
                                    border: 'none',
                                    color: item.color,
                                }}
                            >
                                &nbsp;
                            </li>

                            :
                            (
                                <li
                                    key={item.id}
                                    aria-label={item.ariaLabel}
                                    style={{
                                        ...badgeStyle,
                                        border: item.isVisible
                                            ? `1px solid ${item.color}`
                                            : 'none',
                                        color: item.color,
                                    }}
                                >
                                    {item.isVisible && `${item.label}: ${item.value}`}
                                </li>)
                        }
                    </>
                ))}
            </ul>
        </div>
    );
};
