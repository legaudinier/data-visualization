import { allColor } from "../data/constants";

type TimeRangeFilterProps = {
    value: [number, number]; // Hours from 0 to 24 (e.g., [0, 24] or [6.5, 18])
    onRangeChange: (range: [number, number]) => void;
    step?: number; // 0.5 = 30-min increments, 1 = 1-hour increments
};

const MIN_HOUR = 0;
const MAX_HOUR = 24;

// Major 6-hour landmarks across the 24-hour day
const TIME_TICKS = [
    { hour: 0, label: "12am" },
    { hour: 6, label: "6am" },
    { hour: 12, label: "12pm" },
    { hour: 18, label: "6pm" },
    { hour: 24, label: "12am" },
];

export const formatHourLabel = (hourValue: number): string => {
    if (hourValue === 0 || hourValue === 24) return "12:00 AM";
    if (hourValue === 12) return "12:00 PM";

    const totalMinutes = Math.round(hourValue * 60);
    const hours24 = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const period = hours24 >= 12 ? "PM" : "AM";
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const paddedMinutes = String(minutes).padStart(2, "0");

    return `${hours12}:${paddedMinutes} ${period}`;
};

export const TimeRangeFilter = ({
    value,
    onRangeChange,
    step = 0.5,
}: TimeRangeFilterProps) => {
    const [minVal, maxVal] = value;

    const safeMin = Math.max(MIN_HOUR, Math.min(minVal, MAX_HOUR));
    const safeMax = Math.min(MAX_HOUR, Math.max(maxVal, safeMin));

    const span = MAX_HOUR - MIN_HOUR;
    const minPercent = ((safeMin - MIN_HOUR) / span) * 100;
    const maxPercent = ((safeMax - MIN_HOUR) / span) * 100;

    const handleMinChange = (nextRaw: number) => {
        const clamped = Math.min(nextRaw, safeMax - step);
        const nextMin = Math.max(MIN_HOUR, clamped);
        onRangeChange([nextMin, safeMax]);
    };

    const handleMaxChange = (nextRaw: number) => {
        const clamped = Math.max(nextRaw, safeMin + step);
        const nextMax = Math.min(MAX_HOUR, clamped);
        onRangeChange([safeMin, nextMax]);
    };

    return (
        <div style={{ width: "180px", padding: '31px 0 18px 0', marginRight: '20px' }}>
            <div
                style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    marginBottom: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "rgb(71, 85, 105)",
                }}
            >
                Time
            </div>

            <div style={{ position: "relative", height: "24px" }}>
                <div
                    style={{
                        position: "absolute",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "100%",
                        height: "4px",
                        borderRadius: "2px",
                        backgroundColor: "#e2e8f0",
                    }}
                />

                <div
                    style={{
                        position: "absolute",
                        top: "50%",
                        transform: "translateY(-50%)",
                        left: `${minPercent}%`,
                        width: `${Math.max(0, maxPercent - minPercent)}%`,
                        height: "4px",
                        borderRadius: "2px",
                        backgroundColor: allColor,
                    }}
                />

                <input
                    type="range"
                    min={MIN_HOUR}
                    max={MAX_HOUR}
                    step={step}
                    value={safeMin}
                    onChange={(e) => handleMinChange(Number(e.target.value))}
                    aria-label="Minimum time"
                    style={{
                        position: "absolute",
                        width: "100%",
                        top: 0,
                        height: "24px",
                        margin: 0,
                        background: "transparent",
                        pointerEvents: "none",
                        appearance: "none",
                        WebkitAppearance: "none",
                        zIndex: safeMin > MAX_HOUR - span * 0.1 ? 5 : 3,
                    }}
                    className="dual-range-input"
                />

                <input
                    type="range"
                    min={MIN_HOUR}
                    max={MAX_HOUR}
                    step={step}
                    value={safeMax}
                    onChange={(e) => handleMaxChange(Number(e.target.value))}
                    aria-label="Maximum time"
                    style={{
                        position: "absolute",
                        width: "100%",
                        top: 0,
                        height: "24px",
                        margin: 0,
                        background: "transparent",
                        pointerEvents: "none",
                        appearance: "none",
                        WebkitAppearance: "none",
                        zIndex: 4,
                    }}
                    className="dual-range-input"
                />
            </div>

            {/* AM / PM Tick Marks */}
            <div
                aria-hidden="true"
                style={{
                    position: "relative",
                    width: "calc(100% - 16px)",
                    margin: "0 8px",
                    height: "18px",
                }}
            >
                {TIME_TICKS.map((tick) => {
                    const percent = ((tick.hour - MIN_HOUR) / span) * 100;
                    const isNoonOrMidnight = tick.hour === 0 || tick.hour === 12 || tick.hour === 24;

                    return (
                        <div
                            key={tick.hour}
                            style={{
                                position: "absolute",
                                left: `${percent}%`,
                                transform: "translateX(-50%)",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                            }}
                        >
                            <div
                                style={{
                                    width: "1px",
                                    height: isNoonOrMidnight ? "6px" : "4px",
                                    backgroundColor: "rgb(148, 163, 184)",
                                }}
                            />
                            <span
                                style={{
                                    fontSize: "9px",
                                    fontWeight: isNoonOrMidnight ? 600 : 400,
                                    color: "rgb(100, 116, 139)",
                                    marginTop: "2px",
                                }}
                            >
                                {tick.label}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Selected Start & End Time Readout */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    fontWeight: 600,
                    marginTop: "6px",
                    letterSpacing: "0.03em",
                    color: "rgb(71, 85, 105)",
                }}
            >
                <span>{formatHourLabel(safeMin)}</span>
                <span>{formatHourLabel(safeMax)}</span>
            </div>

            <style>{`
                .dual-range-input::-webkit-slider-thumb {
                    pointer-events: auto;
                    appearance: none;
                    -webkit-appearance: none;
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: 2px solid ${allColor};
                    cursor: pointer;
                }
                .dual-range-input::-moz-range-thumb {
                    pointer-events: auto;
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: #ffffff;
                    border: 2px solid ${allColor};
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};
