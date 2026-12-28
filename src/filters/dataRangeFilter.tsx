import { useState } from "react";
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
    const [mode, setMode] = useState<"range" | "exact">(
        value[0] === value[1] ? "exact" : "range"
    );

    const [minVal, maxVal] = value;
    const safeMin = Math.max(min, Math.min(minVal, max));
    const safeMax = Math.min(max, Math.max(maxVal, safeMin));

    const span = max - min;
    if (span <= 0) {
        return null;
    }

    const minPercent = ((safeMin - min) / span) * 100;
    const maxPercent = ((safeMax - min) / span) * 100;

    const handleModeSwitch = (nextMode: "range" | "exact") => {
        setMode(nextMode);
        if (nextMode === "exact") {
            onRangeChange([safeMin, safeMin]);
        } else {
            const nextMax = Math.min(max, safeMin + step);
            const nextMin = nextMax === safeMin ? Math.max(min, safeMin - step) : safeMin;
            onRangeChange([nextMin, nextMax]);
        }
    };

    const handleMinChange = (nextRaw: number) => {
        const clamped = Math.min(nextRaw, safeMax - step);
        onRangeChange([Math.max(min, clamped), safeMax]);
    };

    const handleMaxChange = (nextRaw: number) => {
        const clamped = Math.max(nextRaw, safeMin + step);
        onRangeChange([safeMin, Math.min(max, clamped)]);
    };

    const handleExactChange = (nextRaw: number) => {
        const clamped = Math.max(min, Math.min(max, nextRaw));
        onRangeChange([clamped, clamped]);
    };

    return (
        <div>
            {/* Top Row: Label + Clean Segmented Pill */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                }}
            >
                <span
                    style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        color: "rgb(71, 85, 105)",
                    }}
                >
                    Date
                </span>

                <div
                    role="group"
                    aria-label="Date selection mode"
                    style={{
                        display: "inline-flex",
                        backgroundColor: "#f1f5f9",
                        borderRadius: "6px",
                        padding: "2px",
                        border: "1px solid #e2e8f0",
                    }}
                >
                    {(["range", "exact"] as const).map((option) => {
                        const active = mode === option;
                        return (
                            <button
                                key={option}
                                type="button"
                                onClick={() => handleModeSwitch(option)}
                                aria-pressed={active}
                                style={{
                                    padding: "2px 7px",
                                    fontSize: "10px",
                                    fontWeight: 600,
                                    textTransform: "capitalize",
                                    border: active ? `1px solid ${allColor}` : "1px solid transparent",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    backgroundColor: active ? "#ffffff" : "transparent",
                                    color: active ? allColor : "#64748b",
                                    boxShadow: active ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                                    transition: "all 150ms ease",
                                }}
                            >
                                {option === "range" ? option : "Day"}
                            </button>
                        );
                    })}
                </div>
            </div>
            {mode === "range" ? (
                <>
                    {/* Dual-thumb range slider */}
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
                </>
            ) : (
                <>
                    {/* Single-thumb slider for exact date */}
                    <div style={{ position: "relative", height: "24px" }}>
                        <div
                            style={{
                                position: "absolute",
                                top: "50%",
                                transform: "translateY(-50%)",
                                width: "100%",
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
                            onChange={(e) => handleExactChange(Number(e.target.value))}
                            aria-label="Exact date"
                            style={{
                                position: "absolute",
                                width: "100%",
                                top: 0,
                                height: "24px",
                                margin: 0,
                                background: "transparent",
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
                            alignItems: "center",
                            justifyContent: "space-between",
                            fontSize: "12px",
                            fontWeight: 600,
                            marginTop: "4px",
                            color: "rgb(71, 85, 105)",
                        }}
                    >
                        <button
                            type="button"
                            disabled={safeMin <= min}
                            onClick={() => handleExactChange(safeMin - step)}
                            aria-label="Previous day"
                            style={{
                                border: "none",
                                background: "none",
                                padding: "0 4px",
                                cursor: safeMin <= min ? "not-allowed" : "pointer",
                                color: "inherit",
                                opacity: safeMin <= min ? 0.35 : 1,
                            }}
                        >
                            ‹
                        </button>

                        <span>Day {formatLabel(safeMin)}</span>

                        <button
                            type="button"
                            disabled={safeMin >= max}
                            onClick={() => handleExactChange(safeMin + step)}
                            aria-label="Next day"
                            style={{
                                border: "none",
                                background: "none",
                                padding: "0 4px",
                                cursor: safeMin >= max ? "not-allowed" : "pointer",
                                color: "inherit",
                                opacity: safeMin >= max ? 0.35 : 1,
                            }}
                        >
                            ›
                        </button>
                    </div>
                </>
            )}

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

export default DataRangeFilter;
