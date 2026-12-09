import { allColor } from "../data/constants";

type DataRangeFilterProps = {
    min: number;
    max: number;
    value: [number, number];
    onRangeChange: (range: [number, number]) => void;
    step?: number;
    formatLabel?: (value: number) => string;
};

export const DataRangeFilter = ({
    min,
    max,
    value,
    onRangeChange,
    step = 1,
    formatLabel = (val) => String(val),
}: DataRangeFilterProps) => {
    const [minVal, maxVal] = value;

    const safeMin = Math.max(min, Math.min(minVal, max));
    const safeMax = Math.min(max, Math.max(maxVal, safeMin));

    const span = max - min;
    if (span <= 0) {
        return null;
    }

    const minPercent = ((safeMin - min) / span) * 100;
    const maxPercent = ((safeMax - min) / span) * 100;

    const handleMinChange = (nextRaw: number) => {
        const clamped = Math.min(nextRaw, safeMax - step);
        const nextMin = Math.max(min, clamped);
        onRangeChange([nextMin, safeMax]);
    };

    const handleMaxChange = (nextRaw: number) => {
        const clamped = Math.max(nextRaw, safeMin + step);
        const nextMax = Math.min(max, clamped);
        onRangeChange([safeMin, nextMax]);
    };

    return (
        <div style={{ width: "150px", padding: '30px 0 18px 0' }}>
            <div
                style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    marginBottom: "6px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "rgb(71, 85, 105)",
                }}
            >
                Date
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
                    min={min}
                    max={max}
                    step={step}
                    value={safeMin}
                    onChange={(e) => handleMinChange(Number(e.target.value))}
                    aria-label="Minimum value"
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
                        zIndex: safeMin > max - span * 0.1 ? 5 : 3,
                    }}
                    className="dual-range-input"
                />

                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={safeMax}
                    onChange={(e) => handleMaxChange(Number(e.target.value))}
                    aria-label="Maximum value"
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

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    fontWeight: 600,
                    marginTop: "4px",
                    letterSpacing: "0.05em",
                    color: "rgb(71, 85, 105)",
                }}
            >
                <span>{formatLabel(safeMin)}</span>
                <span>{formatLabel(safeMax)}</span>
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
