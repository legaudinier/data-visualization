import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface ChartBrushProps {
  width: number;
  height?: number;
  /** Translate offset inside the parent SVG */
  x?: number;
  y?: number;
  /** Increment or change this key (e.g. a reset counter or dataset hash) to clear the brush */
  resetTrigger?: unknown;
  /** Emits [x0, x1] in pixel coordinates (0 to width), or null when cleared */
  onBrushChange: (selection: [number, number] | null) => void;
  /** Optional miniature preview shapes rendered inside the brush track */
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

  // Keep latest callback without re-attaching D3 brush on every render
  const onBrushChangeRef = useRef(onBrushChange);
  onBrushChangeRef.current = onBrushChange;

  useEffect(() => {
    if (!brushRef.current || width <= 0 || height <= 0) return;

    const brushGroup = d3.select(brushRef.current);
    const topLeft = Array.of(0, 0) as [number, number];
    const bottomRight: [number, number] = [width, height];

    const brush = d3
      .brushX()
      .extent([topLeft, bottomRight])
      .on('brush end', (event) => {
        if (!event.sourceEvent) return;

        const selection = event.selection as [number, number] | null;
        if (!selection) {
          onBrushChangeRef.current(null);
          return;
        }

        const [x0, x1] = selection;
        if (Math.abs(x1 - x0) < 4) return;

        onBrushChangeRef.current([x0, x1]);
      });

    brushBehaviorRef.current = brush;
    brushGroup.call(brush);

    return () => {
      brushGroup.on('.brush', null);
    };
  }, [width, height]);

  // Clear selection programmatically when resetTrigger changes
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
