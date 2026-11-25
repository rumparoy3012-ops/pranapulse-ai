import React from 'react';
import { useCommunityPledge } from '../hooks/useCommunityPledge';
import { AccessibleTable } from './shared/AccessibleTable';

export const CommunityHub: React.FC = () => {
  const { pledges, participantCount, setParticipants, togglePledge, impact } = useCommunityPledge();

  return (
    <section aria-labelledby="community-heading" style={{ padding: '1rem 0' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h2 id="community-heading" style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
          Community Clean-Air Action Hub
        </h2>
        <p style={{ color: 'var(--color-text-muted)', margin: '0.25rem 0 0' }}>
          Collective neighborhood air quality stewardship pledges with real-time averted particulate accounting.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ padding: '1.25rem', background: '#f0fdfa', borderRadius: 'var(--radius)', border: '1px solid #99f6e4' }}>
          <div style={{ fontSize: '0.85rem', color: '#0f766e', fontWeight: 600 }}>Active Community Stewards</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f766e' }}>{impact.participantCount.toLocaleString()}</div>
          <div style={{ marginTop: '0.5rem' }}>
            <label htmlFor="participant-input" style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              Simulate Coalition Size:
            </label>
            <input
              id="participant-input"
              type="number"
              min="10"
              max="50000"
              step="50"
              value={participantCount}
              onChange={(e) => setParticipants(Number(e.target.value))}
              style={{ width: '100%', padding: '0.35rem', borderRadius: '4px', border: '1px solid var(--color-border)', marginTop: '0.25rem' }}
            />
          </div>
        </div>

        <div style={{ padding: '1.25rem', background: '#ecfdf5', borderRadius: 'var(--radius)', border: '1px solid #a7f3d0' }}>
          <div style={{ fontSize: '0.85rem', color: '#047857', fontWeight: 600 }}>Total PM2.5 Emissions Averted / Day</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#047857' }}>
            {impact.totalPM25Averted.toLocaleString()} <span style={{ fontSize: '1rem' }}>μg/m³</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#065f46', marginTop: '0.5rem' }}>
            Across {impact.activePledgeCount} active neighborhood covenants
          </div>
        </div>

        <div style={{ padding: '1.25rem', background: '#eff6ff', borderRadius: 'var(--radius)', border: '1px solid #bfdbfe' }}>
          <div style={{ fontSize: '0.85rem', color: '#1d4ed8', fontWeight: 600 }}>CO2 Greenhouse Gas Reduced / Day</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1d4ed8' }}>
            {impact.totalCO2Averted.toLocaleString()} <span style={{ fontSize: '1rem' }}>kg CO2</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#1e40af', marginTop: '0.5rem' }}>
            Equivalent to removing {Math.round(impact.totalCO2Averted / 4.6)} cars from city roads
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {pledges.map((pledge) => (
          <div
            key={pledge.id}
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius)',
              background: 'var(--color-surface)',
              border: pledge.active ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>{pledge.label}</h3>
                <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '4px', background: pledge.active ? '#dcfce7' : '#f1f5f9', color: pledge.active ? '#166534' : 'var(--color-text-muted)', fontWeight: 600 }}>
                  {pledge.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: '0.4rem 0 0' }}>
                {pledge.description}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                -{pledge.pm25AvertedPerDay} μg/m³ PM2.5 • -{pledge.co2AvertedPerDay} kg CO2
              </div>
              <button
                onClick={() => togglePledge(pledge.id)}
                aria-pressed={pledge.active}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--color-primary)',
                  background: pledge.active ? 'var(--color-primary)' : 'transparent',
                  color: pledge.active ? '#ffffff' : 'var(--color-primary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {pledge.active ? '✓ Enacted' : '+ Enact Pledge'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <AccessibleTable
        caption="Community clean air pledges and collective environmental impact"
        headers={['Pledge Name', 'Status', 'Daily PM2.5 Averted', 'Daily CO2 Averted']}
        rows={pledges.map((p) => [p.label, p.active ? 'Enacted' : 'Disabled', `${p.pm25AvertedPerDay} ug/m3`, `${p.co2AvertedPerDay} kg`])}
      />
    </section>
  );
};
