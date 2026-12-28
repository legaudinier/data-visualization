import { useState, useRef, useMemo, useEffect } from 'react';
import { allDataSets } from './data/orderedData';
import {
  allDataBM,
  allDataPM,
  allDataBH,
  allDataPH,
  getDatasetsForChart,
  filterData,
  sumTotals,
} from './data/dataTools';
import {
  allColor,
  CHART_OPTIONS,
  type ChartType,
  type DashboardTab,
} from './data/constants';
import { ChartModal } from './modal/chartModal';
import './App.css';
import {
  type DatasetFilterState,
  type DatasetKey,
} from './filters/dataSetFilters';
import { HeaderTotalChips } from './header/headerTotalChips';
import { buildChipItems } from './header/headerTotalChips.helpers';
import { FilterSidebar } from './filters/filtersSidebar';
import { Tabs } from './tabs/tabs';
import { AllEventsTab } from './tabs/AllEventsTab';
import { AllTotalsTab } from './tabs/AllTotalsTab';
import { PointInTimeTab } from './tabs/PointInTimeTab';
import { AllChartsTab } from './tabs/AllChartsTab';
import { HeatmapsTab } from './tabs/HeatmapsTab';

function App() {
  const [active, setActive] = useState<ChartType | ''>('');
  const [activeTab, setActiveTab] = useState<DashboardTab>('allEvents');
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

  useEffect(() => {
    setDateRange([dataMin, dataMax]);
  }, [dataMin, dataMax]);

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

  const totalDurationDays = Number(MBDurationDays + MPDurationDays + HBDurationDays + HPDurationDays)

  const pmOzTotal = Math.floor(sumTotals(activeDataPM, 'P', 'totalP'));
  const phOzTotal = Math.floor(sumTotals(activeDataPH, 'P', 'totalP'));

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
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  const handleToggle = (key: DatasetKey) => {
    setSelectedFilters((prev) => {
      const next = { ...prev };

      if (key === 'M') {
        const allMSelected = prev.M_b && prev.M_p;
        const targetState = !allMSelected;
        next.M = targetState;
        next.M_b = targetState;
        next.M_p = targetState;
        setFilterAnnouncement(`Dataset M ${targetState ? 'enabled' : 'disabled'}.`);
        return next;
      }

      if (key === 'H') {
        const allHSelected = prev.H_b && prev.H_p;
        const targetState = !allHSelected;
        next.H = targetState;
        next.H_b = targetState;
        next.H_p = targetState;
        setFilterAnnouncement(`Dataset H ${targetState ? 'enabled' : 'disabled'}.`);
        return next;
      }

      next[key] = !prev[key];
      next.M = next.M_b && next.M_p;
      next.H = next.H_b && next.H_p;

      setFilterAnnouncement(
        `Filter ${key.replace('_', ' ')} ${next[key] ? 'enabled' : 'disabled'}.`
      );

      return next;
    });
  };

  const handleResetFilters = () => {
    setSelectedFilters({
      M: true,
      M_b: true,
      M_p: true,
      H: true,
      H_b: true,
      H_p: true,
    });
    setVisibleCharts(
      CHART_OPTIONS.reduce((acc, chart) => {
        acc[chart.key] = true;
        return acc;
      }, {} as Record<ChartType, boolean>)
    );
    setDateRange([dataMin, dataMax]);
    setTimeRange([0, 24]);
    setFilterAnnouncement('All filters reset to default.');
  };

  const eventItems = buildChipItems(
    {
      bm: activeDataBM.length,
      bh: activeDataBH.length,
      pm: activeDataPM.length,
      ph: activeDataPH.length,
    },
    selectedFilters,
    '',
    'events'
  );

  const durationItems = buildChipItems(
    {
      bm: MBDurationDays,
      bh: HBDurationDays,
      pm: MPDurationDays,
      ph: HPDurationDays,
    },
    selectedFilters,
    'd',
    'days'
  );

  const ounceItems = buildChipItems(
    {
      bm: 0,
      bh: 0,
      pm: pmOzTotal,
      ph: phOzTotal,
    },
    selectedFilters,
    'oz',
    'ounces'
  );

  const [visibleCharts, setVisibleCharts] = useState<Record<ChartType, boolean>>(() =>
    CHART_OPTIONS.reduce((acc, chart) => {
      acc[chart.key] = true;
      return acc;
    }, {} as Record<ChartType, boolean>)
  );

  const handleToggleChartVisibility = (key: ChartType, label: string) => {
    setVisibleCharts((prev) => {
      const nextState = !prev[key];
      setFilterAnnouncement(`${label} ${nextState ? 'shown' : 'hidden'}.`);
      return { ...prev, [key]: nextState };
    });
  };

  const aggregatedDatasets = useMemo(
    () => getDatasetsForChart('lineChart', selectedFilters, dateRange, timeRange),
    [selectedFilters, dateRange, timeRange]
  );

  return (
    <div className="app-shell">
      {/* Visually hidden live region for filter status updates */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {filterAnnouncement}
      </div>

      <header className="page-header">
        <div className="page-title-bar">
          <h1 className="page-title">
            730<span className="page-title-sub">ish</span> Days - Data Visualization Project
          </h1>
        </div>

        <section aria-label="Dataset Summary Metrics" style={{ width: '100%' }}>
          <div className="header-summary-section">
            <HeaderTotalChips
              title="Events"
              value={totalEventsCount}
              accentColor={allColor}
              breakdownAriaLabel="Event breakdown by dataset"
              items={eventItems}
            />
            <HeaderTotalChips
              title="Duration"
              value={totalDurationDays}
              unit="days"
              accentColor={allColor}
              breakdownAriaLabel="Duration breakdown"
              items={durationItems}
            />
            <HeaderTotalChips
              title="Ounces"
              value={pmOzTotal + phOzTotal}
              unit="ounces"
              accentColor={allColor}
              breakdownAriaLabel="P breakdown"
              items={ounceItems}
            />
          </div>
        </section>

      </header>

      {/* Responsive Sidebar + Content Shell */}
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar" aria-label="Dashboard Filters">
          <FilterSidebar
            selectedFilters={selectedFilters}
            onToggleDataset={handleToggle}
            visibleCharts={visibleCharts}
            onToggleChart={handleToggleChartVisibility}
            dataMin={dataMin}
            dataMax={dataMax}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
            onResetAll={handleResetFilters}
          />
        </aside>

        <div className="dashboard-content">
          <Tabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            panelId="dashboard-charts-panel"
          />

          <main
            id="dashboard-charts-panel"
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            aria-label="Data Visualizations"
            className="dashboard-main"
          >
            {activeTab === 'allEvents' && (
              <AllEventsTab
                visibleCharts={visibleCharts}
                selectedFilters={selectedFilters}
                dataBM={activeDataBM}
                dataPM={activeDataPM}
                dataBH={activeDataBH}
                dataPH={activeDataPH}
              />
            )}
            {activeTab === 'allTotals' && (
              <AllTotalsTab
                visibleCharts={visibleCharts}
                selectedFilters={selectedFilters}
                aggDataBM={aggregatedDatasets.dataBM}
                aggDataPM={aggregatedDatasets.dataPM}
                aggDataBH={aggregatedDatasets.dataBH}
                aggDataPH={aggregatedDatasets.dataPH}
              />
            )}
            {activeTab === 'pointInTime' && (
              <PointInTimeTab
                visibleCharts={visibleCharts}
                selectedFilters={selectedFilters}
                dataBM={activeDataBM}
                dataPM={activeDataPM}
                dataBH={activeDataBH}
                dataPH={activeDataPH}
              />
            )}
            {activeTab === 'heatmaps' && (
              <HeatmapsTab
                visibleCharts={visibleCharts}
                selectedFilters={selectedFilters}
                dateRange={dateRange}
                timeRange={timeRange}
                dataBM={activeDataBM}
                dataPM={activeDataPM}
                dataBH={activeDataBH}
                dataPH={activeDataPH}
              />
            )}
            {activeTab === 'allCharts' && (
              <AllChartsTab
                onOpenChart={handleOpenChart}
                visibleCharts={visibleCharts}
                selectedFilters={selectedFilters}
                dateRange={dateRange}
                timeRange={timeRange}
                dataBM={activeDataBM}
                dataPM={activeDataPM}
                dataBH={activeDataBH}
                dataPH={activeDataPH}
                aggDataBM={aggregatedDatasets.dataBM}
                aggDataPM={aggregatedDatasets.dataPM}
                aggDataBH={aggregatedDatasets.dataBH}
                aggDataPH={aggregatedDatasets.dataPH}
              />
            )}
          </main>
        </div>
      </div>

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
