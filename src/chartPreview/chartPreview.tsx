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

    const title = modalTitles[chartKey] ?? fallbackTitle;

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
                display: "inline-block",
                padding: 0,
                background: "none",
                textAlign: "left",
                cursor: isEmpty ? "default" : "pointer",
                border: "none",
                borderRadius: "8px",
                overflow: "hidden",
            }}
        >
            <div aria-hidden="true">{children}</div>

            {/* Gray Hover Overlay */}
            {!isEmpty && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: "rgba(31, 41, 55, 0.55)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: isHovered ? 1 : 0,
                        transition: "opacity 160ms ease-in-out",
                        pointerEvents: "none",
                    }}
                >
                    <span
                        style={{
                            color: "#ffffff",
                            fontSize: "16px",
                            fontWeight: 600,
                            letterSpacing: "0.01em",
                            padding: "8px 16px",
                            borderRadius: "6px",
                            backgroundColor: "rgba(17, 24, 39, 0.75)",
                            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
                        }}
                    >
                        {title}
                    </span>
                </div>
            )}
        </button>
    );
};
