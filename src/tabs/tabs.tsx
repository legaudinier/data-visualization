import React, { useRef } from 'react';
import { DashboardTabs } from '../data/constants';
import type { DashboardTab } from '../data/constants';
import './tabs.css';

interface TabsProps {
    activeTab: DashboardTab;
    onTabChange: (tab: DashboardTab) => void;
    panelId?: string;
}

export const Tabs: React.FC<TabsProps> = ({
    activeTab,
    onTabChange,
    panelId = 'dashboard-charts-panel',
}) => {
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

    const handleKeyDown = (
        event: React.KeyboardEvent<HTMLButtonElement>,
        index: number
    ) => {
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % DashboardTabs.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (index - 1 + DashboardTabs.length) % DashboardTabs.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = DashboardTabs.length - 1;
        }

        if (nextIndex !== null) {
            event.preventDefault();
            const nextTab = DashboardTabs[nextIndex];
            onTabChange(nextTab.id);
            tabRefs.current[nextIndex]?.focus();
        }
    };

    return (
        <div
            role="tablist"
            aria-label="Chart Categories"
            className="chart-tabs-list"
            style={{ padding: '0px 28px' }}
        >
            {DashboardTabs.map((tab, index) => {
                const isSelected = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        ref={(el) => {
                            tabRefs.current[index] = el;
                        }}
                        id={`tab-${tab.id}`}
                        role="tab"
                        type="button"
                        aria-selected={isSelected}
                        aria-controls={panelId}
                        tabIndex={isSelected ? 0 : -1}
                        className={`chart-tab-button ${isSelected ? 'active' : ''}`}
                        onClick={() => onTabChange(tab.id)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};
