import { useState, type MouseEvent, type ReactNode } from "react";
import { modalTitles, type ChartType } from "../data/constants";

type ChartPreviewProps = {
    chartKey: ChartType;
    onOpenChart: (chartKey: ChartType, e: MouseEvent<HTMLButtonElement>) => void;
    children: ReactNode;
    fallbackTitle?: string;
    isVisible?: boolean;
    isEmpty?: boolean;
};

export const ChartPreview = ({
    chartKey,
    onOpenChart,
    children,
    fallbackTitle = "Chart",
    isVisible = true,
    isEmpty = false,
}: ChartPreviewProps) => {
    const [isHovered, setIsHovered] = useState(false);

    if (!isVisible) return null;

    // these are one off charts, so they need custom names
    const useFallback =
        chartKey.startsWith("heatmap") || chartKey.startsWith("radial");

    const title = useFallback
        ? (fallbackTitle ?? modalTitles[chartKey])
        : (modalTitles[chartKey] ?? fallbackTitle);

    return (
        <button
            type="button"
            disabled={isEmpty}
            onClick={(e) => {
                if (!isEmpty) {
                    onOpenChart(chartKey, e);
                }
            }}
            onMouseEnter={() => {
                if (!isEmpty) setIsHovered(true);
            }}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => {
                if (!isEmpty) setIsHovered(true);
            }}
            onBlur={() => setIsHovered(false)}
            aria-label={isEmpty ? `${title} (No data available)` : `Expand ${title} in full view`}
            className="svgContainer"
            style={{
                position: "relative",
                display: "inline-flex",
                flexDirection: "column",
                padding: 0,
                background: "none",
                textAlign: "left",
                cursor: isEmpty ? "default" : "pointer",
                border: "none",
                borderRadius: "8px",
                overflow: "hidden",
            }}
        >
            {/* Title on top above the chart */}
            <div
                style={{
                    padding: "12px 16px 4px",
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "rgb(71, 85, 105)",
                    textTransform: 'uppercase'
                }}
            >
                {title}
            </div>

            <div aria-hidden="true">{children}</div>

            {/* Gray Hover Overlay */}
            {!isEmpty && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "rgba(31, 41, 55, 0.55)",
                        opacity: isHovered ? 1 : 0,
                        transition: "opacity 160ms ease-in-out",
                        pointerEvents: "none",
                    }}
                />
            )}
        </button>
    );
};
