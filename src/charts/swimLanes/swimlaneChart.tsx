import React, { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { bColor, pColor, bColorH, pColorH } from '../../data/constants';
import { formatHourAmPm, formatMinutesToTime } from '../../data/timeUtilities';
import { ChartTooltip, type InteractionData } from '../tooltips/chartTooltip';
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
  dayWidth?: number;
  scrollable?: boolean;
  hideToolTip?: boolean;
  dataBM?: any[];
  dataPM?: any[];
  dataBH?: any[];
  dataPH?: any[];
}

// Define colors for each swim lane right here
const LANE_COLORS: Record<SwimlaneItem['lane'], string> = {
  M_Feed: bColor,
  M_Pump: pColor,
  H_Feed: bColorH,
  H_Pump: pColorH,
};

const LANES: SwimlaneItem['lane'][] = ['M_Feed', 'M_Pump', 'H_Feed', 'H_Pump'];
const MARGIN = { top: 30, right: 20, bottom: 25, left: 50 };

// Helper to convert raw items ({ date, time, totals } or already-formatted items)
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
  width = 1800,
  height = 420,
  dayWidth = 40,
  scrollable = true,
  hideToolTip = false,
}) => {
  const [hovered, setHovered] = useState<InteractionData | null>(null);

  const data = useMemo(() => {
    const combined = [
      ...dataBM.map((d) => toSwimlaneItem(d, 'M_Feed')),
      ...dataPM.map((d) => toSwimlaneItem(d, 'M_Pump')),
      ...dataBH.map((d) => toSwimlaneItem(d, 'H_Feed')),
      ...dataPH.map((d) => toSwimlaneItem(d, 'H_Pump')),
    ];
    return combined.filter((item): item is SwimlaneItem => item !== null);
  }, [dataBM, dataPM, dataBH, dataPH]);

  const days = useMemo(
    () =>
      Array.from(new Set(data.map((d) => String(d.day)))).sort(
        (a, b) => Number(a) - Number(b)
      ),
    [data]
  );

  // Limit X-axis labels to evenly spaced ticks when scrollable is false
  const visibleTickDays = useMemo(() => {
    if (scrollable) {
      return new Set(days);
    }
    return new Set(days.filter((day) => Number(day) % 100 === 0));
  }, [days, scrollable]);

  const availableWidth = Math.max(100, width - MARGIN.left - MARGIN.right);
  const innerWidth = scrollable
    ? Math.max(availableWidth, days.length * dayWidth)
    : availableWidth;
  const innerHeight = scrollable ? height - MARGIN.top - 50 : height - MARGIN.top - MARGIN.bottom;

  // X-axis: Days (outer) and sub-lanes (inner)
  const dayScale = useMemo(
    () => d3.scaleBand().domain(days).range([0, innerWidth]).padding(0.15),
    [days, innerWidth]
  );

  const laneScale = useMemo(
    () => d3.scaleBand().domain(LANES).range([0, dayScale.bandwidth()]).padding(0.1),
    [dayScale]
  );

  // Y-axis: 24 hours (0 at bottom to 1440 at top)
  const yScale = useMemo(
    () => d3.scaleLinear().domain([0, 1440]).range([innerHeight, 0]),
    [innerHeight]
  );

  const hourTicks = Array.of(0, 360, 720, 1080, 1440);

  return (
    <div style={{ display: 'flex', width, height }}>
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

      {/* Chart Area (Scrollable or Fitted based on prop) */}
      <div
        style={{
          position: 'relative',
          overflowX: scrollable ? 'auto' : 'hidden',
          overflowY: 'hidden',
          flex: 1,
        }}
      >
        <svg width={innerWidth + MARGIN.right} height={height} style={{ display: 'block' }}>
          <g transform={`translate(0, ${MARGIN.top})`}>
            {/* Day columns & labels */}
            {days.map((day) => {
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
            {data.map((d, i) => {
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
