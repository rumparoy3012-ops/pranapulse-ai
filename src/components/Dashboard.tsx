import React from 'react';
import { useSmogTelemetry } from '../hooks/useSmogTelemetry';
import { InversionPanel } from './InversionPanel';
import { Sparkline } from './shared/Sparkline';
import { AccessibleTable } from './shared/AccessibleTable';
import { LiveAlert } from './shared/LiveAlert';

export const Dashboard: React.FC = () => {
  const {
    telemetryList,
    selectedTelemetry,
    selectedId,
    setSelectedId,
    activeSimulation,
    simulateWinterSmogSpike,
    simulateMonsoonCleansing,
    resetSimulation,
  } = useSmogTelemetry();

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Good': return '#16a34a';
      case 'Moderate': return '#ca8a04';
      case 'Unhealthy for Sensitive Groups': return '#ea580c';
      case 'Unhealthy': return '#dc2626';
      case 'Very Unhealthy': return '#7e22ce';
      default: return '#881337';
    }
  };

  return (
    <section aria-labelledby="dashboard-heading" style={{ padding: '1rem 0' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <h2 id="dashboard-heading" style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
            Hyperlocal Telemetry & Atmospheric Inversion
          </h2>
          <p style={{ color: 'var(--color-text-muted)', margin: '0.25rem 0 0' }}>
            Real-time EPA AQI calculations and boundary-layer inversion modeling across 5 critical Indian corridors.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={simulateWinterSmogSpike}
            style={{ padding: '0.5rem 0.85rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-danger)', background: '#fee2e2', color: '#991b1b', fontWeight: 600, fontSize: '0.85rem' }}
          >
            🌫️ Simulate Winter Smog Spike (+55 AQI)
          </button>
          <button
            onClick={simulateMonsoonCleansing}
            style={{ padding: '0.5rem 0.85rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-safe)', background: '#dcfce7', color: '#166534', fontWeight: 600, fontSize: '0.85rem' }}
          >
            🌧️ Simulate Monsoon Breeze Cleansing (-60 AQI)
          </button>
          <button
            onClick={resetSimulation}
            style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: '0.85rem' }}
          >
            ↺ Reset
          </button>
        </div>
      </div>

      <LiveAlert message={activeSimulation} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', margin: '1rem 0' }}>
        {telemetryList.map(({ corridor, aqi }) => {
          const isSelected = corridor.id === selectedId;
          const catColor = getCategoryColor(aqi.category);
          const syntheticTrend = [
            Math.max(10, aqi.overall - 24), Math.max(10, aqi.overall - 15), Math.max(10, aqi.overall - 5),
            aqi.overall + 8, aqi.overall + 14, Math.max(10, aqi.overall - 2), aqi.overall
          ];

          return (
            <div
              key={corridor.id}
              onClick={() => setSelectedId(corridor.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedId(corridor.id); }}
              aria-pressed={isSelected}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius)',
                background: 'var(--color-surface)',
                border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                boxShadow: 'var(--shadow)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>{corridor.city}</h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{corridor.name}</div>
                </div>
                <span style={{ backgroundColor: `${catColor}20`, color: catColor, padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 700, fontSize: '0.85rem' }}>
                  {aqi.overall} AQI
                </span>
              </div>
              <div style={{ margin: '0.75rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                  PM2.5: <strong>{corridor.pollutants.pm25}</strong> | PM10: <strong>{corridor.pollutants.pm10}</strong>
                </div>
                <Sparkline data={syntheticTrend} label={`${corridor.name} PM2.5`} strokeColor={catColor} />
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: catColor }}>
                {aqi.category} (Dominant: {aqi.dominantPollutant.toUpperCase()})
              </div>
              <AccessibleTable
                caption={`Pollutant sub-indices for ${corridor.name}`}
                headers={['Pollutant', 'Reading', 'AQI Sub-Index']}
                rows={Object.entries(aqi.subIndices).map(([p, v]) => [p.toUpperCase(), (corridor.pollutants as unknown as Record<string, number>)[p] ?? 0, v])}
              />
            </div>
          );
        })}
      </div>

      <InversionPanel corridor={selectedTelemetry.corridor} inversion={selectedTelemetry.inversion} />
    </section>
  );
};
