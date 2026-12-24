import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { bColor, pColor, bColorH, pColorH } from '../../data/constants';
import { formatHourAmPm, formatMinutesToTime } from '../../data/timeUtilities';
import { ChartTooltip, type InteractionData } from '../tooltips/chartTooltip';
import { ChartBrush } from '../chartBrush/chartBrush';
import { ResetBrushButton } from '../chartBrush/resetBrushButton';
import './swimlane.css';

export interface SwimlaneItem {
  day: string | number;
  startMinute: number; // 0 to 1440 (e.g., 6:30 AM = 390)
  duration: number;    // in minutes
  time?: string;
  lane: 'M_Feed' | 'M_Pump' | 'H_Feed' | 'H_Pump';
}

interface SwimlaneChartProps {
  width?: number;
  height?: number;
  hideToolTip?: boolean;
  enableBrush?: boolean;
  dataBM?: any[];
  dataPM?: any[];
  dataBH?: any[];
  dataPH?: any[];
}

const LANE_COLORS: Record<SwimlaneItem['lane'], string> = {
  M_Feed: bColor,
  M_Pump: pColor,
  H_Feed: bColorH,
  H_Pump: pColorH,
};

const LANES: SwimlaneItem['lane'][] = ['M_Feed', 'M_Pump', 'H_Feed', 'H_Pump'];
const MARGIN = { top: 30, right: 20, bottom: 25, left: 50 };
const BRUSH_HEIGHT = 36;
const BRUSH_GAP = 32;

function toSwimlaneItem(d: any, lane: SwimlaneItem['lane']): SwimlaneItem | null {
  const day = d.day ?? d.date;
  if (day === undefined || day === null) return null;

  let startMinute = typeof d.startMinute === 'number' ? d.startMinute : null;
  if (startMinute === null && typeof d.time === 'string') {
    const match = d.time.trim().match(/(\d{1,2}):(\d{2})/);
    if (match) startMinute = Number(match[1]) * 60 + Number(match[2]);
  }
  if (startMinute === null || Number.isNaN(startMinute)) return null;

  const duration =
    typeof d.duration === 'number'
      ? d.duration
      : Math.max(2, Number(d.totals ?? 0) / 60);

  const time = typeof d.time === 'string' ? d.time : formatMinutesToTime(startMinute);

  return { day, startMinute, duration, time, lane };
}

export const SwimlaneChart: React.FC<SwimlaneChartProps> = ({
  dataBM = [],
  dataPM = [],
  dataBH = [],
  dataPH = [],
  width,
  height = 420,
  hideToolTip = false,
  enableBrush = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(width ?? 1200);
  const [hovered, setHovered] = useState<InteractionData | null>(null);
  const [brushedDayRange, setBrushedDayRange] = useState<[number, number] | null>(null);
  const [resetCount, setResetCount] = useState(0);

  // Measure parent container width whenever explicit `width` prop is omitted
  useEffect(() => {
    if (width !== undefined) {
      setMeasuredWidth(width);
      return;
    }
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const rectWidth = Math.floor(el.getBoundingClientRect().width);
      if (rectWidth > 0) setMeasuredWidth(rectWidth);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);

  const effectiveWidth = width ?? measuredWidth;
  const showBrush = enableBrush && !hideToolTip;

  const data = useMemo(() => {
    const combined = [
      ...dataBM.map((d) => toSwimlaneItem(d, 'M_Feed')),
      ...dataPM.map((d) => toSwimlaneItem(d, 'M_Pump')),
      ...dataBH.map((d) => toSwimlaneItem(d, 'H_Feed')),
      ...dataPH.map((d) => toSwimlaneItem(d, 'H_Pump')),
    ];
    return combined.filter((item): item is SwimlaneItem => item !== null);
  }, [dataBM, dataPM, dataBH, dataPH]);

  const allDays = useMemo(
    () =>
      Array.from(new Set(data.map((d) => String(d.day)))).sort(
        (a, b) => Number(a) - Number(b)
      ),
    [data]
  );

  // Days currently visible in the main chart (filtered by brush selection)
  const visibleDays = useMemo(() => {
    if (!brushedDayRange) return allDays;
    const [startIdx, endIdx] = brushedDayRange;
    const sliced = allDays.slice(startIdx, endIdx + 1);
    return sliced.length > 0 ? sliced : allDays;
  }, [allDays, brushedDayRange]);

  const visibleData = useMemo(() => {
    if (!brushedDayRange) return data;
    const allowed = new Set(visibleDays);
    return data.filter((d) => allowed.has(String(d.day)));
  }, [data, visibleDays, brushedDayRange]);

  // Automatically thin X-axis day labels so they never overlap
  const visibleTickDays = useMemo(() => {
    const innerW = Math.max(100, effectiveWidth - MARGIN.left - MARGIN.right);
    const maxLabels = Math.max(2, Math.floor(innerW / 38));
    if (visibleDays.length <= maxLabels) {
      return new Set(visibleDays);
    }
    const step = Math.ceil(visibleDays.length / maxLabels);
    return new Set(visibleDays.filter((_, idx) => idx % step === 0));
  }, [visibleDays, effectiveWidth]);

  const extraBottomSpace = showBrush ? BRUSH_HEIGHT + BRUSH_GAP : 0;
  const innerWidth = Math.max(100, effectiveWidth - MARGIN.left - MARGIN.right);
  const innerHeight = Math.max(60, height - MARGIN.top - MARGIN.bottom - extraBottomSpace);

  // Main X-axis: Visible days (outer) and sub-lanes (inner)
  const dayScale = useMemo(
    () => d3.scaleBand().domain(visibleDays).range([0, innerWidth]).padding(0.15),
    [visibleDays, innerWidth]
  );

  const laneScale = useMemo(
    () => d3.scaleBand().domain(LANES).range([0, dayScale.bandwidth()]).padding(0.1),
    [dayScale]
  );

  // Main Y-axis: 24 hours (0 at bottom to 1440 at top)
  const yScale = useMemo(
    () => d3.scaleLinear().domain(Array.of(0, 1440)).range([innerHeight, 0]),
    [innerHeight]
  );

  // Overview scales for the horizontal brush strip (always spans allDays)
  const overviewDayScale = useMemo(
    () => d3.scaleBand().domain(allDays).range([0, innerWidth]).padding(0.05),
    [allDays, innerWidth]
  );

  const overviewYScale = useMemo(
    () => d3.scaleLinear().domain(Array.of(0, 1440)).range([BRUSH_HEIGHT - 3, 3]),
    []
  );

  // Reset brush only when the underlying day set or showBrush changes
  useEffect(() => {
    setBrushedDayRange(null);
    setResetCount((c) => c + 1);
  }, [allDays, showBrush]);

  const handleResetBrush = () => {
    setBrushedDayRange(null);
    setHovered(null);
    setResetCount((c) => c + 1);
  };

  const hourTicks = Array.of(0, 360, 720, 1080, 1440);

    return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        display: 'flex',
        width: width ?? '100%',
        height,
      }}
    >
      {/* Fixed Y-Axis */}
      <svg width={MARGIN.left} height={height} style={{ flexShrink: 0 }}>
        <g transform={`translate(0, ${MARGIN.top})`}>
          {hourTicks.map((min) => (
            <text
              key={min}
              x={MARGIN.left - 8}
              y={yScale(min)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={10}
              fill="#64748b"
            >
              {formatHourAmPm(min / 60)}
            </text>
          ))}
        </g>
      </svg>

      {/* Main Chart & Brush Strip (No bottom overflow) */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          flex: 1,
        }}
      >
        {showBrush && brushedDayRange && (
          <div>
            <ResetBrushButton onClick={handleResetBrush} />
          </div>
        )}

        <svg width={innerWidth + MARGIN.right} height={height} style={{ display: 'block' }}>
          <g transform={`translate(0, ${MARGIN.top})`}>
            {/* Day columns & labels */}
            {visibleDays.map((day) => {
              const x = dayScale(day) ?? 0;
              const showLabel = visibleTickDays.has(day);
              return (
                <g key={day} transform={`translate(${x}, 0)`}>
                  <rect
                    width={dayScale.bandwidth()}
                    height={innerHeight}
                    fill="#f8fafc"
                  />
                  {showLabel && (
                    <text
                      x={dayScale.bandwidth() / 2}
                      y={innerHeight + 18}
                      textAnchor="middle"
                      fontSize={11}
                      fill="#475569"
                    >
                      {day}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Swimlane bars */}
            {visibleData.map((d, i) => {
              const dayX = dayScale(String(d.day));
              const laneX = laneScale(d.lane);
              if (dayX === undefined || laneX === undefined) return null;

              const yBottom = yScale(d.startMinute);
              const yTop = yScale(d.startMinute + d.duration);
              const barHeight = Math.max(3, yBottom - yTop);
              const y = yBottom - barHeight;

              const [dataset, eventType] = d.lane.split('_');
              const barCenterX = dayX + laneX + laneScale.bandwidth() / 2;

              return (
                <rect
                  key={i}
                  className={!hideToolTip ? 'swimlaneBar' : undefined}
                  x={dayX + laneX}
                  y={y}
                  width={Math.max(1, laneScale.bandwidth())}
                  height={barHeight}
                  rx={2}
                  fill={LANE_COLORS[d.lane]}
                  stroke={LANE_COLORS[d.lane]}
                  onMouseEnter={
                    hideToolTip
                      ? undefined
                      : () =>
                          setHovered({
                            variant: 'swimlane',
                            xPos: barCenterX,
                            yPos: y + MARGIN.top,
                            chartWidth: innerWidth,
                            chartHeight: innerHeight,
                            dataset,
                            name: eventType,
                            time: d.time,
                            duration: d.duration,
                            day: d.day,
                          })
                  }
                  onMouseLeave={hideToolTip ? undefined : () => setHovered(null)}
                />
              );
            })}

            {/* Horizontal Brush Strip underneath the X-axis */}
            {showBrush && (
              <ChartBrush
                width={innerWidth}
                height={BRUSH_HEIGHT}
                y={innerHeight + BRUSH_GAP}
                resetTrigger={resetCount}
                onBrushChange={(selection) => {
                  setHovered(null);
                  if (!selection || allDays.length === 0) {
                    setBrushedDayRange(null);
                    return;
                  }
                  const step = innerWidth / Math.max(1, allDays.length);
                  const startIdx = Math.max(0, Math.floor(selection[0] / step));
                  const endIdx = Math.min(allDays.length - 1, Math.floor(selection[1] / step));
                  setBrushedDayRange([startIdx, Math.max(startIdx, endIdx)]);
                }}
              >
                {data.map((d, i) => {
                  const ox = overviewDayScale(String(d.day));
                  if (ox === undefined) return null;
                  const oyBottom = overviewYScale(d.startMinute);
                  const oyTop = overviewYScale(d.startMinute + d.duration);
                  const oHeight = Math.max(1.5, oyBottom - oyTop);
                  return (
                    <rect
                      key={`overview-${i}`}
                      x={ox}
                      y={oyBottom - oHeight}
                      width={Math.max(1, overviewDayScale.bandwidth())}
                      height={oHeight}
                      fill={LANE_COLORS[d.lane]}
                      fillOpacity={0.55}
                      pointerEvents="none"
                    />
                  );
                })}
              </ChartBrush>
            )}
          </g>
        </svg>

        {/* Shared Tooltip Overlay */}
        {!hideToolTip && (
          <div
            style={{
              width: innerWidth,
              height: innerHeight,
              position: 'absolute',
              top: 0,
              left: 0,
              pointerEvents: 'none',
            }}
          >
            <ChartTooltip interactionData={hovered} />
          </div>
        )}
      </div>
    </div>
  );
};
