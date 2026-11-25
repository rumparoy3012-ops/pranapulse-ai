import React from 'react';
import { InversionState, Corridor } from '../lib/types';
import { AccessibleTable } from './shared/AccessibleTable';

interface InversionPanelProps {
  corridor: Corridor;
  inversion: InversionState;
}

export const InversionPanel: React.FC<InversionPanelProps> = ({ corridor, inversion }) => {
  const isTrap = inversion.isInversion;
  const statusColor = isTrap ? 'var(--color-danger)' : 'var(--color-safe)';

  return (
    <div
      style={{
        padding: '1.25rem',
        borderRadius: 'var(--radius)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow)',
        marginTop: '1rem',
      }}
    >
      <h3
        style={{
          fontSize: '1.1rem',
          fontWeight: 700,
          marginBottom: '0.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}
      >
        <span>🌡️ Boundary-Layer Thermal Inversion Model</span>
        <span
          style={{
            fontSize: '0.75rem',
            padding: '0.2rem 0.5rem',
            borderRadius: '999px',
            backgroundColor: isTrap ? '#fee2e2' : '#dcfce7',
            color: isTrap ? '#991b1b' : '#166534',
            fontWeight: 600,
          }}
        >
          {isTrap ? 'INVERSION ACTIVE (Smog Lid)' : 'NORMAL LAPSE RATE (Dispersive)'}
        </span>
      </h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '1rem',
        }}
      >
        <div style={{ padding: '0.75rem', background: 'var(--color-bg)', borderRadius: 'var(--radius)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Lapse Rate (ΔT)</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 700, color: statusColor }}>
            {inversion.lapseRate > 0 ? `+${inversion.lapseRate}°C` : `${inversion.lapseRate}°C`}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            Upper: {corridor.upperTemperature}°C | Ground: {corridor.temperature}°C
          </div>
        </div>

        <div style={{ padding: '0.75rem', background: 'var(--color-bg)', borderRadius: 'var(--radius)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Wind Stagnation Factor</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-text)' }}>
            {inversion.stagnationFactor}×
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            Surface Wind: {corridor.windSpeed} km/h
          </div>
        </div>

        <div style={{ padding: '0.75rem', background: 'var(--color-bg)', borderRadius: 'var(--radius)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Pollutant Multiplier</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 700, color: statusColor }}>
            {inversion.concentrationMultiplier}×
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            Ground trapping intensification
          </div>
        </div>
      </div>

      <AccessibleTable
        caption={`Boundary layer inversion metrics for ${corridor.name}`}
        headers={['Metric', 'Value', 'Significance']}
        rows={[
          ['Lapse Rate ΔT', `${inversion.lapseRate}°C`, isTrap ? 'Warm air lid prevents vertical dispersion' : 'Vertical mixing unobstructed'],
          ['Wind Stagnation', `${inversion.stagnationFactor}x`, 'Surface wind speed inverse resistance'],
          ['Concentration Multiplier', `${inversion.concentrationMultiplier}x`, 'Particulate accumulation rate'],
        ]}
      />
    </div>
  );
};
