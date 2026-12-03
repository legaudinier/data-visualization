import { useState, useRef } from 'react';
import { Scatterplot } from "./charts//scatterplot/Scatterplot";
import { LineChart } from './charts/lineChart/LineChart';
import { BarChart } from "./charts//barChart/barChart";
// import { PieChart } from './pieChart/pieChart';
import { Heatmap } from './charts//heatmap/Heatmap';
import { BubblePlot } from './charts//bubblePlot/bubblePlot';
import {
  allDataBM,
  allDataPM,
  allDataBH,
  allDataPH,
  allTotalsArrayM,
  allTotalsArrayH,
  bColor,
  bColorH,
  pColor,
  pColorH,
  allColor,
  combinedResultsBM,
  combinedResultsPM,
  combinedResultsBH,
  combinedResultsPH,
  modalTitles,
  resultBM,
  resultPM,
  resultBH,
  resultPH,
  type ChartType
} from './data/dataTools';
import { Modal } from './modal';
import './App.css';
import DatasetFilters, {
  type DatasetFilterState,
  type DatasetKey,
} from './dataSetFilters';

function App() {
  const [active, setActive] = useState<string>('');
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

  const activeDataBM = selectedFilters.M_b ? allDataBM : [];
  const activeDataPM = selectedFilters.M_p ? allDataPM : [];
  const activeDataBH = selectedFilters.H_b ? allDataBH : [];
  const activeDataPH = selectedFilters.H_p ? allDataPH : [];

  const totalEventsCount =
    activeDataBM.length + activeDataPM.length + activeDataBH.length + activeDataPH.length;

  const SECONDS_PER_DAY = 86400; // 60 * 60 * 24

  const getDays = (arr: any, event: string) => {
    const totals = arr.find((item: any) => item.event === event)?.totals ?? 0;
    return Number((totals / SECONDS_PER_DAY).toFixed(0));
  };

  const MBDurationDays = selectedFilters.M_b ? getDays(allTotalsArrayM, 'B') : 0;
  const MPDurationDays = selectedFilters.M_p ? getDays(allTotalsArrayM, 'P') : 0;
  const HBDurationDays = selectedFilters.H_b ? getDays(allTotalsArrayH, 'B') : 0;
  const HPDurationDays = selectedFilters.H_p ? getDays(allTotalsArrayH, 'P') : 0;

  const totalDurationDays = (MBDurationDays + MPDurationDays + HBDurationDays + HPDurationDays).toFixed(0)

  const handleOpenChart = (
    chartKey: string,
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

  // break up modal into its own component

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
              color: '#0f172a',
            }}
          >
            Data Visualization Project
          </h1>
        </div>

        <div className="header-controls-row">
          <DatasetFilters
            selected={selectedFilters}
            onToggle={handleToggle}
            title="Filters"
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
                  fontSize: '12px',
                  fontWeight: 600,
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
                  aria-label={`B M: ${allDataBM.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.M_b ? `1px solid ${bColor}` : 'none',
                    color: bColor,
                  }}
                >
                  {selectedFilters.M_b && `Feed: ${allDataBM.length}`}
                </li>
                <li
                  aria-label={`B H: ${allDataBH.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.H_b ? `1px solid ${bColorH}` : 'none',
                    color: bColorH,
                  }}
                >
                  {selectedFilters.H_b && `Feed: ${allDataBH.length}`}
                </li>
                <li
                  aria-label={`P M: ${allDataPM.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.M_p ? `1px solid ${pColor}` : 'none',
                    color: pColor,
                  }}
                >
                  {selectedFilters.M_p && `Pump: ${allDataPM.length}`}
                </li>
                <li
                  aria-label={`P H: ${allDataPH.length} events`}
                  style={{
                    ...badgeStyle,
                    border: selectedFilters.H_p ? `1px solid ${pColorH}` : 'none',
                    color: pColorH,
                  }}
                >
                  {selectedFilters.H_p && `Pump: ${allDataPH.length}`}
                </li>
              </ul>
            </div>

            {/* Total Duration */}
            <div className="header-metric-card">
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
        <button
          type="button"
          onClick={(e) => handleOpenChart('scatterplot', e)}
          aria-label={`Expand ${modalTitles.scatterplot ?? 'Scatterplot'} in full view`}
          className="svgContainer"
          style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
        >
          <div aria-hidden="true">
            <Scatterplot
              dataBM={activeDataBM}
              dataPM={activeDataPM}
              dataBH={activeDataBH}
              dataPH={activeDataPH}
              width={375}
              height={300}
              circleSize={1}
              hideToolTip={true}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={(e) => handleOpenChart('p', e)}
          aria-label={`Expand ${modalTitles.p ?? 'Line Chart'} in full view`}
          className="svgContainer"
          style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
        >
          <div aria-hidden="true">
            <LineChart
              dataBM={activeDataBM?.length == 0 ? activeDataBM : combinedResultsBM}
              dataPM={activeDataPM?.length == 0 ? activeDataPM : combinedResultsPM}
              dataBH={activeDataBH?.length == 0 ? activeDataBH : combinedResultsBH}
              dataPH={activeDataPH?.length == 0 ? activeDataPH : combinedResultsPH}
              width={375}
              height={300}
              circleSize={1}
              hideToolTip={true}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={(e) => handleOpenChart('totals', e)}
          aria-label={`Expand ${modalTitles.totals ?? 'Bar Chart'} in full view`}
          className="svgContainer"
          style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
        >
          <div aria-hidden="true">
            <BarChart
              dataBM={activeDataBM?.length == 0 ? activeDataBM : combinedResultsBM}
              dataPM={activeDataPM?.length == 0 ? activeDataPM : combinedResultsPM}
              dataBH={activeDataBH?.length == 0 ? activeDataBH : combinedResultsBH}
              dataPH={activeDataPH?.length == 0 ? activeDataPH : combinedResultsPH}
              width={375}
              height={300}
              hideData={true}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={(e) => handleOpenChart('bubble', e)}
          aria-label={`Expand ${modalTitles.bubble ?? 'Bubble Plot'} in full view`}
          className="svgContainer"
          style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
        >
          <div aria-hidden="true">
            <BubblePlot
              dataBM={activeDataBM?.length == 0 ? activeDataBM : resultBM}
              dataPM={activeDataPM?.length == 0 ? activeDataPM : resultPM}
              dataBH={activeDataBH?.length == 0 ? activeDataBH : resultBH}
              dataPH={activeDataPH?.length == 0 ? activeDataPH : resultPH}
              width={375}
              height={300}
              hideData={true}
            />
          </div>
        </button>

        {selectedFilters.M_b && (
          <button
            type="button"
            onClick={(e) => handleOpenChart('bHeatmapM', e)}
            aria-label={`Expand ${modalTitles.bHeatmap ?? 'B Heatmap M'} in full view`}
            className="svgContainer"
            style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
          >
            <div aria-hidden="true">
              <Heatmap
                dataToggleM={selectedFilters.M_b}
                dataToggleH={false}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'b'}
              />
            </div>
          </button>
        )}

        {selectedFilters.M_p && (
          <button
            type="button"
            onClick={(e) => handleOpenChart('pHeatmapM', e)}
            aria-label={`Expand ${modalTitles.pHeatmap ?? 'P Heatmap M'} in full view`}
            className="svgContainer"
            style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
          >
            <div aria-hidden="true">
              <Heatmap
                dataToggleM={selectedFilters.M_p}
                dataToggleH={false}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'p'}
              />
            </div>
          </button>
        )}

        {selectedFilters.H_b && (
          <button
            type="button"
            onClick={(e) => handleOpenChart('bHeatmapH', e)}
            aria-label={`Expand ${modalTitles.bHeatmap ?? 'B Heatmap H'} in full view`}
            className="svgContainer"
            style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
          >
            <div aria-hidden="true">
              <Heatmap
                dataToggleM={false}
                dataToggleH={selectedFilters.H_b}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'b'}
              />
            </div>
          </button>
        )}

        {selectedFilters.H_p && (
          <button
            type="button"
            onClick={(e) => handleOpenChart('pHeatmapH', e)}
            aria-label={`Expand ${modalTitles.pHeatmap ?? 'P Heatmap H'} in full view`}
            className="svgContainer"
            style={{ background: 'none', textAlign: 'left', cursor: 'pointer', border: 'none' }}
          >
            <div aria-hidden="true">
              <Heatmap
                dataToggleM={false}
                dataToggleH={selectedFilters.H_p}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'p'}
              />
            </div>
          </button>
        )}
      </main>

      {/* Expanded Chart Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={modalTitles[active as ChartType] ?? 'HeatMap - P Data'}
      >
        {active === 'scatterplot' && (
          <Scatterplot
            width={20000}
            height={500}
            circleSize={10}
            hideToolTip={false}
            dataBM={activeDataBM}
            dataPM={activeDataPM}
            dataBH={activeDataBH}
            dataPH={activeDataPH}
          />
        )}
        {active === 'p' && (
          <LineChart
            dataBM={activeDataBM?.length == 0 ? activeDataBM : combinedResultsBM}
            dataPM={activeDataPM?.length == 0 ? activeDataPM : combinedResultsPM}
            dataBH={activeDataBH?.length == 0 ? activeDataBH : combinedResultsBH}
            dataPH={activeDataPH?.length == 0 ? activeDataPH : combinedResultsPH}
            width={18000}
            height={500}
            circleSize={8}
            hideToolTip={false}
          />
        )}
        {active === 'totals' && (
          <BarChart
            dataBM={activeDataBM?.length == 0 ? activeDataBM : combinedResultsBM}
            dataPM={activeDataPM?.length == 0 ? activeDataPM : combinedResultsPM}
            dataBH={activeDataBH?.length == 0 ? activeDataBH : combinedResultsBH}
            dataPH={activeDataPH?.length == 0 ? activeDataPH : combinedResultsPH}
            width={20000}
            height={500}
            hideData={false}
          />
        )}
        {active === 'bHeatmapM' && (
          <Heatmap
            width={1000}
            height={500}
            hideTooltip={false}
            dataToggleM={selectedFilters.M_b}
            dataToggleH={false}
            heatmapVersion={'b'}
          />
        )}
        {active === 'pHeatmapM' && (
          <Heatmap
            width={1000}
            height={500}
            hideTooltip={false}
            dataToggleM={selectedFilters.M_p}
            dataToggleH={false}
            heatmapVersion={'p'}
          />
        )}
        {active === 'bHeatmapH' && (
          <Heatmap
            width={1000}
            height={500}
            hideTooltip={false}
            dataToggleM={false}
            dataToggleH={selectedFilters.H_b}
            heatmapVersion={'b'}
          />
        )}
        {active === 'pHeatmapH' && (
          <Heatmap
            width={1000}
            height={500}
            hideTooltip={false}
            dataToggleM={false}
            dataToggleH={selectedFilters.H_p}
            heatmapVersion={'p'}
          />
        )}
        {active === 'bubble' && (
          <BubblePlot
            width={10000}
            height={500}
            dataBM={activeDataBM}
            dataPM={activeDataPM}
            dataBH={activeDataBH}
            dataPH={activeDataPH}
            hideData={false}
          />
        )}
      </Modal>
    </div>
  );
}

export default App;
