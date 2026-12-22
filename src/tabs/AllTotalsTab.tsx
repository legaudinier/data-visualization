import React from 'react';

interface AllTotalsTabProps {

}

export const AllTotalsTab: React.FC<AllTotalsTabProps> = ({

}) => {
    return (
        <section aria-labelledby="all-events-heading">
            <header style={{ marginBottom: '16px' }}>
                <h2 id="all-events-heading" style={{ padding: '20', fontSize: '18px', color: '#0f172a' }}>
                    All Totals
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#475569' }}>
                    Individual Feed and Pump occurrences across days and timelines.
                </p>
            </header>

        </section>
    );
};
