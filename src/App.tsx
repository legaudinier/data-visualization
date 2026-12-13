import { useState, useRef, useMemo, useEffect } from 'react';
import { Scatterplot } from "./charts//scatterplot/Scatterplot";
import { LineChart } from './charts/lineChart/LineChart';
import { BarChart } from "./charts//barChart/barChart";
// import { PieChart } from './pieChart/pieChart';
import { Heatmap } from './charts//heatmap/Heatmap';
import { BubblePlot } from './charts//bubblePlot/bubblePlot';
import { allDataSets } from './data/orderedData'
import {
  allDataBM,
  allDataPM,
  allDataBH,
  allDataPH,
  getDatasetsForChart,
  filterData,
  sumTotals
} from './data/dataTools';
import {
  bColor,
  bColorH,
  pColor,
  pColorH,
  allColor,
  type ChartType
} from './data/constants';
import { ChartModal } from './modal/chartModal'
import './App.css';
import DatasetFilters, {
  type DatasetFilterState,
  type DatasetKey,
} from './filters/dataSetFilters';
import { DataRangeFilter } from './filters/dataRangeFilter';
import { TimeRangeFilter } from './filters/timeRangeFilters'
import { ChartPreview } from './chartPreview/chartPreview'

function App() {
  const [active, setActive] = useState<ChartType | ''>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [filterAnnouncement, setFilterAnnouncement] = useState<string>('');
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [selectedFilters, setSelectedFilters] = useState<DatasetFilterState>({
    M: true,
    M_b: true,
    M_p: true,
    H: true,
    H_b: true,
    H_p: true,
  });

  const { dataMin, dataMax } = useMemo(() => {
    const activeBM = selectedFilters.M_b ? allDataBM : [];
    const activePM = selectedFilters.M_p ? allDataPM : [];
    const activeBH = selectedFilters.H_b ? allDataBH : [];
    const activePH = selectedFilters.H_p ? allDataPH : [];

    const merged = [...activeBM, ...activePM, ...activeBH, ...activePH];

    if (merged.length === 0) {
      return { activeData: merged, dataMin: 0, dataMax: 0 };
    }

    const dates = merged.map((d) => Number(d.date)).filter((n) => !Number.isNaN(n));
    return {
      activeData: merged,
      dataMin: dates.length > 0 ? Math.min(...dates) : 0,
      dataMax: dates.length > 0 ? Math.max(...dates) : 0,
    };
  }, [selectedFilters]);

  const [dateRange, setDateRange] = useState<[number, number]>([dataMin, dataMax]);
  const [timeRange, setTimeRange] = useState<[number, number]>([0, 24]);

  const activeDataBM = selectedFilters.M_b ? filterData(allDataSets, 'B', 'M', dateRange, timeRange) : [];
  const activeDataPM = selectedFilters.M_p ? filterData(allDataSets, 'P', 'M', dateRange, timeRange) : [];
  const activeDataBH = selectedFilters.H_b ? filterData(allDataSets, 'B', 'H', dateRange, timeRange) : [];
  const activeDataPH = selectedFilters.H_p ? filterData(allDataSets, 'P', 'H', dateRange, timeRange) : [];

  const isChartEmpty =
    activeDataBM.length === 0 &&
    activeDataPM.length === 0 &&
    activeDataBH.length === 0 &&
    activeDataPH.length === 0;

  useEffect(() => {
    setDateRange([dataMin, dataMax]);
  }, [dataMin, dataMax]);

  const { scatterPlotData, combinedData, bubbleData } = useMemo(
    () => ({
      scatterPlotData: getDatasetsForChart('scatterplot', selectedFilters, dateRange, timeRange),
      combinedData: getDatasetsForChart('lineChart', selectedFilters, dateRange, timeRange),
      bubbleData: getDatasetsForChart('bubble', selectedFilters, dateRange, timeRange),
    }),
    [selectedFilters, dateRange, timeRange]
  );

  const modalDatasets = useMemo(
    () => getDatasetsForChart(active, selectedFilters, dateRange, timeRange),
    [active, selectedFilters, dateRange, timeRange]
  );

  const totalEventsCount =
    activeDataBM.length + activeDataPM.length + activeDataBH.length + activeDataPH.length;

  const MBDurationDays = selectedFilters.M_b ? sumTotals(activeDataBM) : 0;
  const MPDurationDays = selectedFilters.M_p ? sumTotals(activeDataPM) : 0;
  const HBDurationDays = selectedFilters.H_b ? sumTotals(activeDataBH) : 0;
  const HPDurationDays = selectedFilters.H_p ? sumTotals(activeDataPH) : 0;

  const totalDurationDays = (MBDurationDays + MPDurationDays + HBDurationDays + HPDurationDays).toFixed(0)

  const handleOpenChart = (
    chartKey: ChartType,
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    lastTriggerRef.current = event.currentTarget;
    setActive(chartKey);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Return keyboard focus to the button that opened the modal
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  const handleToggle = (key: DatasetKey) => {
    setSelectedFilters((prev) => {
      const next = { ...prev };

      // 1. Handle Parent 'M' Click
      if (key === 'M') {
        const allMSelected = prev.M_b && prev.M_p;
        const targetState = !allMSelected;
        next.M = targetState;
        next.M_b = targetState;
        next.M_p = targetState;
        setFilterAnnouncement(
          `Dataset M ${targetState ? 'enabled' : 'disabled'}.`
        );
        return next;
      }

      // 2. Handle Parent 'H' Click
      if (key === 'H') {
        const allHSelected = prev.H_b && prev.H_p;
        const targetState = !allHSelected;
        next.H = targetState;
        next.H_b = targetState;
        next.H_p = targetState;
        setFilterAnnouncement(
          `Dataset H ${targetState ? 'enabled' : 'disabled'}.`
        );
        return next;
      }

      // 3. Handle Individual Child Click (M_b, M_p, H_b, H_p)
      next[key] = !prev[key];

      // Keep parent keys in sync with their children
      next.M = next.M_b && next.M_p;
      next.H = next.H_b && next.H_p;

      setFilterAnnouncement(
        `Filter ${key.replace('_', ' ')} ${next[key] ? 'enabled' : 'disabled'}.`
      );

      return next;
    });
  };

  const badgeStyle = {
    padding: '3px 8px',
    borderRadius: '6px',
    backgroundColor: '#ffffff',
  };

  return (
    <div
      style={{
        width: '95%',
        margin: '0 auto',
        paddingTop: '20px',
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}
    >
      {/* Visually hidden live region for filter status updates */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {filterAnnouncement}
      </div>
      {/* Page Header & Controls */}
      <header className="page-header">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingBottom: '10px',
            marginBottom: '20px',
            borderBottom: '1px solid #64748b',
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: '24px',
              fontWeight: 700,
              color: 'rgb(71, 85, 105)'
            }}
          >
            730<span style={{ fontSize: '16px' }}>ish</span> Days - Data Visualization Project
          </h1>
        </div>

        <div className="header-controls-row">
          <DatasetFilters
            selected={selectedFilters}
            onToggle={handleToggle}
            title="Filters"
          />
          <DataRangeFilter
            min={dataMin}
            max={dataMax}
            value={dateRange}
            onRangeChange={setDateRange}
          />
          {/* To Do, an time/hour filter */}
          <TimeRangeFilter
            value={timeRange}
            onRangeChange={setTimeRange}
            step={0.5}
          />

          {/* Dataset Summary Region */}
          <section
            aria-label="Dataset Summary Metrics"
            className="header-summary-section"
          >
            {/* Total Events */}
            <div className="header-metric-card">
              <h2
                style={{
                  margin: '0 0 6px 0',
                  fontSize: '18px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#475569',
                }}
              >
                Total Events
              </h2>
              <p
                style={{
                  margin: '0 0 12px 0',
                  fontSize: '28px',
                  fontWeight: 800,
                  color: allColor,
                }}
              >
                {totalEventsCount}
              </p>
              <ul
                aria-label="Event breakdown by dataset"
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <li
                  aria-label={`B M: ${activeDataBM.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.M_b ? `1px solid ${bColor}` : 'none',
                    color: bColor,
                  }}
                >
                  {selectedFilters.M_b && `Feed: ${activeDataBM.length}`}
                </li>
                <li
                  aria-label={`B H: ${activeDataBH.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.H_b ? `1px solid ${bColorH}` : 'none',
                    color: bColorH,
                  }}
                >
                  {selectedFilters.H_b && `Feed: ${activeDataBH.length}`}
                </li>
                <li
                  aria-label={`P M: ${activeDataPM.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.M_p ? `1px solid ${pColor}` : 'none',
                    color: pColor,
                  }}
                >
                  {selectedFilters.M_p && `Pump: ${activeDataPM.length}`}
                </li>
                <li
                  aria-label={`P H: ${activeDataPH.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.H_p ? `1px solid ${pColorH}` : 'none',
                    color: pColorH,
                  }}
                >
                  {selectedFilters.H_p && `Pump: ${activeDataPH.length}`}
                </li>
              </ul>
            </div>

            {/* Total Duration */}
            <div className="header-metric-card">
              <h2
                style={{
                  margin: '0 0 6px 0',
                  fontSize: '18px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#475569',
                }}
              >
                Total Duration
              </h2>
              <p
                style={{
                  margin: '0 0 12px 0',
                  fontSize: '28px',
                  fontWeight: 800,
                  color: allColor,
                }}
              >
                {totalDurationDays}{' '}
                <span style={{ fontSize: '15px', fontWeight: 600 }}>days</span>
              </p>
              <ul
                aria-label="Duration breakdown"
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                <li
                  aria-label={`B: ${MBDurationDays} days`}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    border: selectedFilters.M_b ? `1px solid ${bColor}` : 'none',
                    color: bColor,
                  }}
                >
                  {selectedFilters.M_b && `Feed: ${MBDurationDays}d`}
                </li>
                <li
                  aria-label={`P: ${HBDurationDays} days`}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    border: selectedFilters.H_b ? `1px solid ${bColorH}` : 'none',
                    color: bColorH,
                  }}
                >
                  {selectedFilters.H_b && `Feed: ${HBDurationDays}d`}
                </li>
                <li
                  aria-label={`P: ${MPDurationDays} days`}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    border: selectedFilters.M_p ? `1px solid ${pColor}` : 'none',
                    color: pColor,
                  }}
                >
                  {selectedFilters.M_p && `Pump: ${MPDurationDays}d`}
                </li>
                <li
                  aria-label={`P: ${HPDurationDays} days`}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#ffffff',
                    border: selectedFilters.H_p ? `1px solid ${pColorH}` : 'none',
                    color: pColorH,
                  }}
                >
                  {selectedFilters.H_p && `Pump: ${HPDurationDays}d`}
                </li>

              </ul>
            </div>

            {/* Total Amount */}
            {/* <div className="header-metric-card--last">
              <h2
                style={{
                  margin: '0 0 6px 0',
                  fontSize: '12px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#475569',
                }}
              >
                Total Amount
              </h2>
              <p
                style={{
                  margin: '0 0 12px 0',
                  fontSize: '28px',
                  fontWeight: 800,
                  color: pColor,
                }}
              >
                P{' '}
                <span style={{ fontSize: '15px', fontWeight: 600 }}>
                  <abbr title="ounces" style={{ textDecoration: 'none' }}>
                    oz
                  </abbr>
                </span>
              </p>
            </div> */}
          </section>
        </div>
      </header>

      {/* Main Content Area: Interactive Chart Grid */}
      <main
        aria-label="Data Visualizations"
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
        }}
      >
        <ChartPreview
          chartKey="scatterplot"
          fallbackTitle="ScatterPlot Chart"
          onOpenChart={handleOpenChart}
          isEmpty={isChartEmpty}
        >
          <Scatterplot
            {...scatterPlotData}
            width={375}
            height={300}
            circleSize={1}
            hideToolTip={true}
          />
        </ChartPreview>

        <ChartPreview
          chartKey="lineChart"
          fallbackTitle="Line Chart"
          onOpenChart={handleOpenChart}
          isEmpty={isChartEmpty}
        >
          <LineChart
            {...combinedData}
            width={375}
            height={300}
            circleSize={1}
            hideToolTip={true}
          />
        </ChartPreview>

        <ChartPreview
          chartKey="barChart"
          fallbackTitle="Bar Chart"
          onOpenChart={handleOpenChart}
          isEmpty={isChartEmpty}
        >
          <BarChart
            {...combinedData}
            width={375}
            height={300}
            hideData={true}
          />
        </ChartPreview>

        <ChartPreview
          chartKey="bubble"
          fallbackTitle="Bubble Plot Chart"
          onOpenChart={handleOpenChart}
          isEmpty={isChartEmpty}
        >
          <BubblePlot
            {...bubbleData}
            width={375}
            height={300}
            hideData={true}
          />
        </ChartPreview>

        {selectedFilters.M_b && (
          <ChartPreview
            chartKey="bHeatmapM"
            fallbackTitle="M: Feed - HeatMap"
            onOpenChart={handleOpenChart}
            isEmpty={isChartEmpty}
          >
            <Heatmap
              width={375}
              height={300}
              hideTooltip={true}
              heatmapVersion={'MB'}
              dateRange={dateRange}
              timeRange={timeRange}
            />
          </ChartPreview>
        )}

        {selectedFilters.M_p && (
          <ChartPreview
            chartKey="pHeatmapM"
            fallbackTitle="M: Pump - Heatmap"
            onOpenChart={handleOpenChart}
            isEmpty={isChartEmpty}
          >
            <Heatmap
              width={375}
              height={300}
              hideTooltip={true}
              heatmapVersion={'MP'}
              dateRange={dateRange}
              timeRange={timeRange}
            />
          </ChartPreview>
        )}

        {selectedFilters.H_b && (
          <ChartPreview
            chartKey="bHeatmapH"
            fallbackTitle="H: Feed - Heatmap"
            onOpenChart={handleOpenChart}
            isEmpty={isChartEmpty}
          >
            <Heatmap
              width={375}
              height={300}
              hideTooltip={true}
              heatmapVersion={'HB'}
              dateRange={dateRange}
              timeRange={timeRange}
            />
          </ChartPreview>
        )}

        {selectedFilters.H_p && (
          <ChartPreview
            chartKey="pHeatmapH"
            fallbackTitle="H: Pump Heatmap"
            onOpenChart={handleOpenChart}
            isEmpty={isChartEmpty}
          >
            <Heatmap
              width={375}
              height={300}
              hideTooltip={true}
              heatmapVersion={'HP'}
              dateRange={dateRange}
              timeRange={timeRange}
            />
          </ChartPreview>
        )}
      </main>

      {/* Expanded Chart Modal */}
      <ChartModal
        activeChart={active}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        selectedFilters={selectedFilters}
        dateRange={dateRange}
        {...modalDatasets}
      />
    </div>
  );
}

export default App;
