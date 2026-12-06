import { useEffect, useMemo, useState } from "react";
import { allColor } from './data/constants'
import * as d3 from "d3";

type DataRangeFilterProps<T> = {
    data: T[];
    getValue: (item: T) => number;
    step?: number;
    formatLabel?: (value: number) => string;
    onRangeChange: (range: [number, number]) => void;
};

export const DataRangeFilter = <T,>({
    data,
    getValue,
    step = 1,
    formatLabel = (val) => String(val),
    onRangeChange,
}: DataRangeFilterProps<T>) => {
    // Compute the dataset's min and max values
    const { dataMin, dataMax } = useMemo(() => {
        if (!data || data.length === 0) {
            return { dataMin: 0, dataMax: 0 };
        }
        const [min, max] = d3.extent(data, getValue);
        return {
            dataMin: min ?? 0,
            dataMax: max ?? 0,
        };
    }, [data, getValue]);

    const [minVal, setMinVal] = useState<number>(dataMin);
    const [maxVal, setMaxVal] = useState<number>(dataMax);

    // Sync slider thumbs whenever the incoming dataset's min/max changes
    useEffect(() => {
        setMinVal(dataMin);
        setMaxVal(dataMax);
        onRangeChange([dataMin, dataMax]);
    }, [dataMin, dataMax]);

    const span = dataMax - dataMin;
    const minPercent = span > 0 ? ((minVal - dataMin) / span) * 100 : 0;
    const maxPercent = span > 0 ? ((maxVal - dataMin) / span) * 100 : 100;

    const handleMinChange = (nextRaw: number) => {
        const clamped = Math.min(nextRaw, maxVal - step);
        const safeMin = Math.max(dataMin, clamped);
        setMinVal(safeMin);
        onRangeChange([safeMin, maxVal]);
    };

    const handleMaxChange = (nextRaw: number) => {
        const clamped = Math.max(nextRaw, minVal + step);
        const safeMax = Math.min(dataMax, clamped);
        setMaxVal(safeMax);
        onRangeChange([minVal, safeMax]);
    };

    if (data.length === 0 || dataMin === dataMax) {
        return null;
    }

    return (
        <div style={{ width: "150px", padding: "8px 0" }}>
            {/* Current Selected Min / Max Readout */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    fontWeight: 500,
                    marginBottom: "6px",
                }}
            >
                <span>{formatLabel(minVal)}</span>
                <span>{formatLabel(maxVal)}</span>
            </div>

            {/* Dual-Thumb Track Container */}
            <div style={{ position: "relative", height: "24px" }}>
                {/* Base Track */}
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

                {/* Active Highlighted Range */}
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

                {/* Minimum Thumb */}
                <input
                    type="range"
                    min={dataMin}
                    max={dataMax}
                    step={step}
                    value={minVal}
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
                        zIndex: minVal > dataMax - span * 0.1 ? 5 : 3,
                    }}
                    className="dual-range-input"
                />

                {/* Maximum Thumb */}
                <input
                    type="range"
                    min={dataMin}
                    max={dataMax}
                    step={step}
                    value={maxVal}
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

            {/* Enable pointer events only on the draggable thumbs */}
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
