import { useState, type ReactNode } from "react";

type MinimizeChartContainerProps = {
    title: string;
    headerRight?: ReactNode;
    isEmpty?: boolean;
    emptyMessage?: string;
    expandedHeight?: number;
    minimizedHeight?: number;
    width?: string | number;
    defaultMinimized?: boolean;
    children: (height: number, isMinimized: boolean) => ReactNode;
};

export const MinimizeChartContainer = ({
    title,
    headerRight,
    isEmpty = false,
    emptyMessage = "No event data available for the selected filters.",
    expandedHeight = 600,
    minimizedHeight = 160,
    width = "100%",
    defaultMinimized = false,
    children,
}: MinimizeChartContainerProps) => {
    const [isMinimized, setIsMinimized] = useState(defaultMinimized);
    const activeHeight = isMinimized ? minimizedHeight : expandedHeight;

    return (
        <section
            aria-label={title}
            className="svgContainer"
            style={{
                display: "flex",
                flexDirection: "column",
                width,
                backgroundColor: "#ffffff",
                borderRadius: "8px",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 16px 8px",
                    gap: "12px",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <button
                        type="button"
                        onClick={() => setIsMinimized((prev) => !prev)}
                        aria-expanded={!isMinimized}
                        aria-label={isMinimized ? `Expand ${title}` : `Minimize ${title}`}
                        title={isMinimized ? "Expand chart" : "Minimize chart"}
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "26px",
                            height: "26px",
                            border: 'none',
                            cursor: "pointer",
                            padding: 0,
                            background: 'transparent'
                        }}
                    >
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.25"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            style={{
                                transform: isMinimized ? "rotate(0deg)" : "rotate(180deg)",
                                transition: "transform 180ms ease",
                            }}
                        >
                            <polyline points="6 9 12 15 18 9" />
                        </svg>
                    </button>

                    <span
                        style={{
                            fontSize: "15px",
                            fontWeight: 600,
                            color: "rgb(71, 85, 105)",
                            textTransform: "uppercase",
                        }}
                    >
                        {title}
                    </span>
                </div>

                {!isMinimized && headerRight}
            </div>

            {isEmpty ? (
                <div
                    style={{
                        padding: "48px 24px",
                        textAlign: "center",
                        color: "#64748b",
                        fontSize: "14px",
                    }}
                >
                    {emptyMessage}
                </div>
            ) : (
                <div>{children(activeHeight, isMinimized)}</div>
            )}
        </section>
    );
};
