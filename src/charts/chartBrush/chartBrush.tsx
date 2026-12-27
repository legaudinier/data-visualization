import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface ChartBrushProps {
  width: number;
  height?: number;
  x?: number;
  y?: number;
  resetTrigger?: unknown;
  onBrushChange: (selection: [number, number] | null) => void;
  children?: React.ReactNode;
}

export const ChartBrush: React.FC<ChartBrushProps> = ({
  width,
  height = 36,
  x = 0,
  y = 0,
  resetTrigger,
  onBrushChange,
  children,
}) => {
  const brushRef = useRef<SVGGElement | null>(null);
  const brushBehaviorRef = useRef<d3.BrushBehavior<unknown> | null>(null);
  const prevWidthRef = useRef<number>(width);

  const onBrushChangeRef = useRef(onBrushChange);
  onBrushChangeRef.current = onBrushChange;

  useEffect(() => {
    if (!brushRef.current || width <= 0 || height <= 0) return;

    const brushGroup = d3.select(brushRef.current);
    const existingSelection = d3.brushSelection(brushRef.current) as [number, number] | null;

    const brushExtent: [[number, number], [number, number]] = [
      Array.of(0, 0) as [number, number],
      [width, height],
    ];

    const brush = d3
      .brushX()
      .extent(brushExtent)
      .on('brush end', (event) => {
        if (!event.sourceEvent) return;

        const selection = event.selection as [number, number] | null;
        if (!selection) {
          onBrushChangeRef.current(null);
          return;
        }

        const x0 = Math.max(0, Math.min(width, selection[0]));
        const x1 = Math.max(0, Math.min(width, selection[1]));
        if (Math.abs(x1 - x0) < 4) return;

        onBrushChangeRef.current([x0, x1]);
      });

    brushBehaviorRef.current = brush;
    brushGroup.call(brush);

    if (existingSelection && prevWidthRef.current > 0 && prevWidthRef.current !== width) {
      const ratio = width / prevWidthRef.current;
      const scaledX0 = Math.max(0, Math.min(width, existingSelection[0] * ratio));
      const scaledX1 = Math.max(0, Math.min(width, existingSelection[1] * ratio));

      if (scaledX1 - scaledX0 >= 4) {
        brushGroup.call(brush.move, [scaledX0, scaledX1]);
      } else {
        brushGroup.call(brush.move, null);
        onBrushChangeRef.current(null);
      }
    }

    prevWidthRef.current = width;

    return () => {
      brushGroup.on('.brush', null);
    };
  }, [width, height]);

  useEffect(() => {
    if (brushRef.current && brushBehaviorRef.current) {
      d3.select(brushRef.current).call(brushBehaviorRef.current.move, null);
    }
  }, [resetTrigger]);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        width={width}
        height={height}
        fill="#f8fafc"
        stroke="#cbd5e1"
        rx={4}
      />
      {children}
      <g ref={brushRef} />
    </g>
  );
};
