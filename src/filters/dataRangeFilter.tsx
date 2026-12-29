import { useState, type CSSProperties } from "react";
import { allColor } from "../data/constants";
import "../filters/dataRangeFilter.css";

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
        <div
            className="date-range-filter"
            style={{ "--accent-color": allColor } as CSSProperties}
        >
            {/* Top Row: Label + Clean Segmented Pill */}
            <div className="date-range-header">
                <span className="date-range-label">Date</span>

                <div
                    role="group"
                    aria-label="Date selection mode"
                    className="date-range-mode-group"
                >
                    {(["range", "exact"] as const).map((option) => {
                        const active = mode === option;
                        return (
                            <button
                                key={option}
                                type="button"
                                onClick={() => handleModeSwitch(option)}
                                aria-pressed={active}
                                className={`date-range-mode-btn${active ? " is-active" : ""}`}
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
                    <div className="date-range-slider-container">
                        <div className="date-range-track date-range-track-bg" />
                        <div
                            className="date-range-track date-range-track-fill"
                            style={{
                                left: `${minPercent}%`,
                                width: `${Math.max(0, maxPercent - minPercent)}%`,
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
                            style={{ zIndex: safeMin > max - span * 0.1 ? 5 : 3 }}
                            className="dual-range-input dual-range-input--dual"
                        />
                        <input
                            type="range"
                            min={min}
                            max={max}
                            step={step}
                            value={safeMax}
                            onChange={(e) => handleMaxChange(Number(e.target.value))}
                            aria-label="Maximum value"
                            style={{ zIndex: 4 }}
                            className="dual-range-input dual-range-input--dual"
                        />
                    </div>

                    <div className="date-range-footer">
                        <span>{formatLabel(safeMin)}</span>
                        <span>{formatLabel(safeMax)}</span>
                    </div>
                </>
            ) : (
                <>
                    {/* Single-thumb slider for exact date */}
                    <div className="date-range-slider-container">
                        <div className="date-range-track date-range-track-full" />
                        <input
                            type="range"
                            min={min}
                            max={max}
                            step={step}
                            value={safeMin}
                            onChange={(e) => handleExactChange(Number(e.target.value))}
                            aria-label="Exact date"
                            className="dual-range-input dual-range-input--exact"
                        />
                    </div>

                    <div className="date-range-footer date-range-footer--exact">
                        <button
                            type="button"
                            disabled={safeMin <= min}
                            onClick={() => handleExactChange(safeMin - step)}
                            aria-label="Previous day"
                            className="date-range-step-btn"
                        >
                            ‹
                        </button>

                        <span>Day {formatLabel(safeMin)}</span>

                        <button
                            type="button"
                            disabled={safeMin >= max}
                            onClick={() => handleExactChange(safeMin + step)}
                            aria-label="Next day"
                            className="date-range-step-btn"
                        >
                            ›
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default DataRangeFilter;
