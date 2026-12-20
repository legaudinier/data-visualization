import React, { useMemo } from 'react';
import * as d3 from 'd3';
import { bColor, pColor, bColorH, pColorH } from '../../data/constants';

export interface SwimlaneItem {
  day: string | number;
  startMinute: number; // 0 to 1440 (e.g., 6:30 AM = 390)
  duration: number;    // in minutes
  lane: 'M_Feed' | 'M_Pump' | 'H_Feed' | 'H_Pump';
}

interface SwimlaneChartProps {
  width?: number;
  height?: number;
  dayWidth?: number;
  scrollable?: boolean;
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
const MARGIN = { top: 24, right: 16, bottom: 28, left: 44 };
const MAX_NON_SCROLLABLE_TICKS = 10;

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

  return { day, startMinute, duration, lane };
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
}) => {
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

  // Limit X-axis labels to at most 10 evenly spaced ticks when scrollable is false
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
  const innerHeight = height - MARGIN.top - MARGIN.bottom;

  // X-axis: Days (outer) and sub-lanes (inner)
  const dayScale = useMemo(
    () => d3.scaleBand().domain(days).range([0, innerWidth]).padding(0.15),
    [days, innerWidth]
  );

  const laneScale = useMemo(
    () => d3.scaleBand().domain(LANES).range([0, dayScale.bandwidth()]).padding(0.1),
    [dayScale]
  );

  // Y-axis: 24 hours (0 to 1440 minutes)
  const yScale = useMemo(
    () => d3.scaleLinear().domain([0, 1440]).range([0, innerHeight]),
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
              {min === 0 || min === 1440
                ? '12a'
                : min === 720
                ? '12p'
                : `${min / 60 > 12 ? min / 60 - 12 + 'p' : min / 60 + 'a'}`}
            </text>
          ))}
        </g>
      </svg>

      {/* Chart Area (Scrollable or Fitted based on prop) */}
      <div
        style={{
          overflowX: scrollable ? 'auto' : 'hidden',
          overflowY: 'hidden',
          flex: 1,
        }}
      >
        <svg width={innerWidth + MARGIN.right} height={height}>
          <g transform={`translate(0, ${MARGIN.top})`}>
            {/* Horizontal grid lines */}
            {hourTicks.map((min) => (
              <line
                key={min}
                x1={0}
                x2={innerWidth}
                y1={yScale(min)}
                y2={yScale(min)}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
              />
            ))}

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

              const y = yScale(d.startMinute);
              const barHeight = Math.max(3, yScale(d.startMinute + d.duration) - y);

              return (
                <rect
                  key={i}
                  x={dayX + laneX}
                  y={y}
                  width={Math.max(1, laneScale.bandwidth())}
                  height={barHeight}
                  rx={2}
                  fill={LANE_COLORS[d.lane]}
                >
                  <title>{`Day ${d.day} - ${d.lane}: ${Math.round(d.duration)} min`}</title>
                </rect>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
