import { useState } from 'react'
import { Scatterplot } from "./scatterplot/Scatterplot";
import { LineChart } from './lineChart/LineChart';
import { BarChart } from "./barChart/barChart";
// import { PieChart } from './pieChart/pieChart';
import { Heatmap } from './heatmap/Heatmap';
import { BubblePlot } from './bubblePlot/bubblePlot';
import {
  allDataBM,
  allDataPM,
  allDataBH,
  allDataPH,
  allTotalsArrayM,
  bColor,
  bColorH,
  pColor,
  pColorH,
  allColor,
  modalTitles,
  type ChartType
} from './dataTools'
import { Modal } from './modal'
import './App.css'
import DatasetFilters, {
  type DatasetFilterState,
  type DatasetKey,
} from './dataSetFilters';

function App() {
  const [active, setActive] = useState('')
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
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
        return next;
      }

      // 2. Handle Parent 'H' Click
      if (key === 'H') {
        const allHSelected = prev.H_b && prev.H_p;
        const targetState = !allHSelected;
        next.H = targetState;
        next.H_b = targetState;
        next.H_p = targetState;
        return next;
      }

      // 3. Handle Individual Child Click (M_b, M_p, H_b, H_p)
      next[key] = !prev[key];

      // Keep parent keys in sync with their children
      next.M = next.M_b && next.M_p;
      next.H = next.H_b && next.H_p;

      return next;
    });
  };

  // To Do
  // donut charts for the totals in the top
  // legends in the charts
  // tooltips working on all charts
  // brush and zoom?

  return (
    <>
      <div
        style={{
          width: '95%',
          paddingTop: '20px',
          fontFamily: 'Arial, Helvetica, sans-serif'
        }}>
        <div
          style={{
            margin: '0 auto 24px auto',
            padding: '24px 28px',
            backgroundColor: '#ffffff',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingBottom: '10px',
              marginBottom: '20px',
              borderBottom: '1px solid gray',
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#0f172a' }}>
                Data Visualization Project
              </h1>
            </div>
          </div>
          <div>
            <div
              style={{
                display: 'flex',
                gap: '16px',
              }}
            >
              <DatasetFilters
                selected={selectedFilters}
                onToggle={handleToggle}
                title="Filters"
              />
              <div style={{
                padding: '0px 20px',
                borderLeft: '1px solid gray'
              }}>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: '#64748b',
                    marginBottom: '6px',

                  }}
                >
                  Total Events
                </div>
                <div
                  style={{
                    fontSize: '28px',
                    fontWeight: 800,
                    color: allColor,
                    marginBottom: '12px',
                  }}
                >
                  {allDataBM.length + allDataPM.length + allDataBH.length + allDataPH.length}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '12px', fontWeight: 600 }}>
                  <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ffffff', border: `1px solid ${bColor}`, color: bColor }}>
                    B-M: {allDataBM.length}
                  </span>
                  <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ffffff', border: `1px solid ${bColorH}`, color: bColorH }}>
                    B-H: {allDataBH.length}
                  </span>
                  <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ffffff', border: `1px solid ${pColor}`, color: pColor }}>
                    P-M: {allDataPM.length}
                  </span>
                  <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ffffff', border: `1px solid ${pColorH}`, color: pColorH }}>
                    P-H: {allDataPH.length}
                  </span>
                </div>
              </div>
              <div
                style={{
                  padding: '0px 20px',
                  borderLeft: '1px solid gray',
                  borderRight: '1px solid gray',
                  height: '120px'
                }}
              >
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: '#64748b',
                    marginBottom: '6px',
                  }}
                >
                  Total Duration
                </div>
                <div
                  style={{
                    fontSize: '28px',
                    fontWeight: 800,
                    color: allColor,
                    marginBottom: '12px',
                  }}
                >
                  {(((allTotalsArrayM[0].totals + allTotalsArrayM[1].totals) / 60) / 60 / 24).toFixed(2)}{' '}
                  <span style={{ fontSize: '15px', fontWeight: 600 }}>days</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '12px', fontWeight: 600 }}>
                  <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ffffff', border: `1px solid ${bColor}`, color: bColor }}>
                    B: {(((allTotalsArrayM[1].totals) / 60) / 60 / 24).toFixed(2)}d
                  </span>
                  <span style={{ padding: '3px 8px', borderRadius: '6px', backgroundColor: '#ffffff', border: `1px solid ${pColor}`, color: pColor }}>
                    P: {(((allTotalsArrayM[0].totals) / 60) / 60 / 24).toFixed(2)}d
                  </span>
                </div>
              </div>
              <div
                style={{
                  padding: '0px 20px',
                  height: '120px'

                }}
              >
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: '#64748b',
                    marginBottom: '6px',
                  }}
                >
                  Total Amount
                </div>
                <div
                  style={{
                    fontSize: '28px',
                    fontWeight: 800,
                    color: pColor,
                    marginBottom: '12px',
                  }}
                >
                  P <span style={{ fontSize: '15px', fontWeight: 600 }}>oz</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap'
        }}>
          {/* Smaller charts to click to maximize up */}
          <div onClick={() => { setActive('scatterplot'); setIsModalOpen(true) }} className="svgContainer">
            <Scatterplot
              dataToggleM={selectedFilters.M}
              dataToggleH={selectedFilters.H}
              width={375}
              height={300}
              circleSize={1}
              hideToolTip={true} />
          </div>
          <div onClick={() => { setActive('p'); setIsModalOpen(true) }}
            className="svgContainer">
            <LineChart
              dataBM={activeDataBM}
              dataPM={activeDataPM}
              dataBH={activeDataBH}
              dataPH={activeDataPH}
              width={375}
              height={300}
              circleSize={1}
              hideToolTip={true} />
          </div>
          <div onClick={() => { setActive('totals'); setIsModalOpen(true) }}
            className="svgContainer">
            <BarChart
              dataToggleM={selectedFilters.M}
              dataToggleH={selectedFilters.H}
              width={375}
              height={300}
              hideData={true} />
          </div>
          <div onClick={() => { setActive('bubble'); setIsModalOpen(true) }}
            className="svgContainer">
            <BubblePlot
              dataToggleM={selectedFilters.M}
              dataToggleH={selectedFilters.H}
              width={375}
              height={300}
              hideData={true} />
          </div>
          {selectedFilters.M_b &&
            <div onClick={() => { setActive('bHeatmapM'); setIsModalOpen(true) }}
              className="svgContainer">
              <Heatmap
                dataToggleM={selectedFilters.M_b}
                dataToggleH={false}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'b'} />
            </div>}
          {selectedFilters.M_p &&
            <div onClick={() => { setActive('pHeatmapM'); setIsModalOpen(true) }}
              className="svgContainer">
              <Heatmap
                dataToggleM={selectedFilters.M_p}
                dataToggleH={false}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'p'} />
            </div>}
          {selectedFilters.H_b &&
            <div onClick={() => { setActive('bHeatmapH'); setIsModalOpen(true) }}
              className="svgContainer">
              <Heatmap
                dataToggleM={false}
                dataToggleH={selectedFilters.H_b}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'b'} />
            </div>
          }
          {selectedFilters.H_p &&
            <div onClick={() => { setActive('pHeatmapH'); setIsModalOpen(true) }}
              className="svgContainer">
              <Heatmap
                dataToggleM={false}
                dataToggleH={selectedFilters.H_p}
                width={375}
                height={300}
                hideTooltip={true}
                heatmapVersion={'p'} />
            </div>
          }
        </div>
        {/* donut chart all the breadown */}
        {/* <PieChart data={data} width={400} height={400} /> */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={modalTitles[active as ChartType] ?? 'HeatMap - P Data'}
        >
          {active === 'scatterplot' &&
            <Scatterplot
              width={20000}
              dataToggleM={selectedFilters.M}
              dataToggleH={selectedFilters.H}
              height={500}
              circleSize={10}
              hideToolTip={false} />}
          {active === 'p' &&
            <LineChart
              dataBM={activeDataBM}
              dataPM={activeDataPM}
              dataBH={activeDataBH}
              dataPH={activeDataPH}
              width={18000}
              height={500}
              circleSize={8}
              hideToolTip={false} />}
          {active === 'totals' &&
            <BarChart
              dataToggleM={selectedFilters.M}
              dataToggleH={selectedFilters.H}
              width={20000}
              height={500}
              hideData={false} />}
          {active === 'bHeatmapM' &&
            <Heatmap
              width={1000}
              height={500}
              hideTooltip={false}
              dataToggleM={selectedFilters.M_b}
              dataToggleH={false}
              heatmapVersion={'b'} />}
          {active === 'pHeatmapM' &&
            <Heatmap
              width={1000}
              height={500}
              hideTooltip={false}
              dataToggleM={selectedFilters.M_p}
              dataToggleH={false}
              heatmapVersion={'p'} />}
          {active === 'bHeatmapH' &&
            <Heatmap
              width={1000}
              height={500}
              hideTooltip={false}
              dataToggleM={false}
              dataToggleH={selectedFilters.H_b}
              heatmapVersion={'b'} />}
          {active === 'pHeatmapH' &&
            <Heatmap
              width={1000}
              height={500}
              hideTooltip={false}
              dataToggleM={false}
              dataToggleH={selectedFilters.H_p}
              heatmapVersion={'p'} />}
          {active === 'bubble' &&
            <BubblePlot
              width={10000}
              height={500}
              dataToggleM={selectedFilters.M}
              dataToggleH={selectedFilters.H}
              hideData={false} />}
        </Modal>
      </div>
    </>
  )
}

export default App
