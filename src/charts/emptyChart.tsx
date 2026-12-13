type EmptyChartProps = {
    width: number;
    height: number;
    message?: string;
};

export const EmptyChart = ({
    width,
    height,
    message = 'No data available, please adjust filters',
}: EmptyChartProps) => {
    return (
        <div>
            <svg width={width} height={height}>
                <text
                    x={width / 2}
                    y={height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#6b7280"
                    fontSize={14}
                >
                    {message}
                </text>
            </svg>
        </div>
    );
};
