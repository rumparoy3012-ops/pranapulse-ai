import React from 'react';
import { useCleanCommute } from '../hooks/useCleanCommute';
import { TransitMode } from '../lib/types';
import { AccessibleTable } from './shared/AccessibleTable';

export const TransitRouter: React.FC = () => {
  const {
    originId,
    destId,
    setOriginId,
    setDestId,
    distanceKm,
    setDistanceKm,
    routes,
    selectedMode,
    setSelectedMode,
    exposureSavings,
    corridors,
  } = useCleanCommute();

  const maxDose = Math.max(...routes.map((r) => r.totalDose), 1);

  return (
    <section aria-labelledby="transit-heading" style={{ padding: '1rem 0' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h2 id="transit-heading" style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
          Clean-Corridor Transit Exposure Router
        </h2>
        <p style={{ color: 'var(--color-text-muted)', margin: '0.25rem 0 0' }}>
          Dijkstra pathfinding optimized for cumulative inhaled particulate dose (μg) rather than time alone.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
        <div>
          <label htmlFor="origin-select" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Origin Corridor:
          </label>
          <select
            id="origin-select"
            value={originId}
            onChange={(e) => setOriginId(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          >
            {corridors.map((c) => (
              <option key={c.id} value={c.id}>{`${c.city} - ${c.name}`}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="dest-select" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Destination Corridor:
          </label>
          <select
            id="dest-select"
            value={destId}
            onChange={(e) => setDestId(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)' }}
          >
            {corridors.map((c) => (
              <option key={c.id} value={c.id}>{`${c.city} - ${c.name}`}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="distance-input" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Route Distance (km): {distanceKm}
          </label>
          <input
            id="distance-input"
            type="range"
            min="3"
            max="30"
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      <div style={{ padding: '0.85rem 1rem', background: '#dcfce7', borderRadius: 'var(--radius)', border: '1px solid #86efac', color: '#166534', marginBottom: '1rem', fontWeight: 600, fontSize: '0.9rem' }}>
        ✨ Choosing HVAC-filtered Metro over open-air walking/cycling averts <strong>{exposureSavings.savedDose} μg</strong> of PM2.5 (<strong>{exposureSavings.percentReduction}%</strong> pulmonary exposure reduction).
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {routes.map((route) => {
          const isSelected = selectedMode === route.mode;
          const ratio = (route.totalDose / maxDose) * 100;
          const isBest = route.mode === 'metro';

          return (
            <div
              key={route.mode}
              onClick={() => setSelectedMode(route.mode as TransitMode)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedMode(route.mode as TransitMode); }}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{route.label}</span>
                {isBest && (
                  <span style={{ fontSize: '0.7rem', background: '#dcfce7', color: '#166534', padding: '0.15rem 0.4rem', borderRadius: '4px', fontWeight: 700 }}>
                    LOWEST DOSE
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: '0.35rem 0' }}>
                Est. Duration: <strong>{route.travelTimeMin} mins</strong>
              </div>
              <div style={{ margin: '0.5rem 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                  <span>Inhaled Dose:</span>
                  <span style={{ color: isBest ? 'var(--color-safe)' : 'var(--color-text)' }}>{route.totalDose} μg</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'var(--color-bg)', borderRadius: '4px', overflow: 'hidden', marginTop: '0.25rem' }}>
                  <div style={{ width: `${ratio}%`, height: '100%', background: isBest ? 'var(--color-safe)' : ratio > 60 ? 'var(--color-danger)' : 'var(--color-warning)' }} />
                </div>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                Breathing: {route.breathingRate} L/min | Infiltration: {Math.round(route.exposureFactor * 100)}%
              </div>
            </div>
          );
        })}
      </div>

      <AccessibleTable
        caption="Transit route particulate exposure comparison"
        headers={['Mode', 'Duration (min)', 'Breathing Rate (L/min)', 'Infiltration Factor', 'Cumulative Dose (ug)']}
        rows={routes.map((r) => [r.label, r.travelTimeMin, r.breathingRate, `${Math.round(r.exposureFactor * 100)}%`, `${r.totalDose} ug`])}
      />
    </section>
  );
};
