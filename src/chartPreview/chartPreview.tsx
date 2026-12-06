import type { MouseEvent, ReactNode } from "react";
import { modalTitles, type ChartType } from "../data/dataTools";

type ChartPreviewProps = {
    chartKey: ChartType;
    onOpenChart: (chartKey: ChartType, e: MouseEvent<HTMLButtonElement>) => void;
    children: ReactNode;
    fallbackTitle?: string;
    isVisible?: boolean;
};

export const ChartPreview = ({
    chartKey,
    onOpenChart,
    children,
    fallbackTitle = "Chart",
    isVisible = true,
}: ChartPreviewProps) => {
    if (!isVisible) return null;

    const title = modalTitles[chartKey] ?? fallbackTitle;

    return (
        <button
            type="button"
            onClick={(e) => onOpenChart(chartKey, e)}
            aria-label={`Expand ${title} in full view`}
            className="svgContainer"
            style={{ background: "none", textAlign: "left", cursor: "pointer", border: "none" }}
        >
            <div aria-hidden="true">{children}</div>
        </button>
    );
};
