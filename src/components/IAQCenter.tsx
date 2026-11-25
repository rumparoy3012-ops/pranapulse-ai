import React, { useState } from 'react';
import { useIAQCalculator } from '../hooks/useIAQCalculator';
import { AccessibleTable } from './shared/AccessibleTable';

export const IAQCenter: React.FC = () => {
  const { config, updateConfig, cadrResult, ventWindows } = useIAQCalculator();
  const [showDIYGuide, setShowDIYGuide] = useState<boolean>(false);

  return (
    <section aria-labelledby="iaq-heading" style={{ padding: '1rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <h2 id="iaq-heading" style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
            Indoor Air Quality (IAQ) & Low-Cost Hack Center
          </h2>
          <p style={{ color: 'var(--color-text-muted)', margin: '0.25rem 0 0' }}>
            Room clearance CADR physics, 4 ACH air change modeling, and smart natural ventilation schedules.
          </p>
        </div>
        <button
          onClick={() => setShowDIYGuide((prev) => !prev)}
          style={{ padding: '0.5rem 0.85rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-primary)', background: showDIYGuide ? 'var(--color-primary)' : 'var(--color-surface)', color: showDIYGuide ? '#ffffff' : 'var(--color-primary)', fontWeight: 600, fontSize: '0.85rem' }}
        >
          {showDIYGuide ? 'Hide DIY Hack Guide' : '🛠️ View ₹2,000 DIY Box-Fan HEPA Guide'}
        </button>
      </div>

      {showDIYGuide && (
        <div style={{ padding: '1.25rem', background: '#f0fdfa', border: '1px solid #99f6e4', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: '0 0 0.5rem', color: '#0f766e', fontSize: '1.1rem' }}>
            Corsi-Rosenthal Box-Fan HEPA Hack (Clean Air on a Budget)
          </h3>
          <p style={{ fontSize: '0.9rem', margin: '0 0 0.75rem' }}>
            Commercial purifiers cost ₹15,000–35,000. Build a verified CADR ~350 m³/h unit in under 20 minutes for under ₹2,000:
          </p>
          <ol style={{ fontSize: '0.85rem', paddingLeft: '1.25rem', lineHeight: '1.7' }}>
            <li><strong>Materials:</strong> 1x 20-inch standard box fan (or table fan), 1x MERV-13 / H11 HEPA furnace filter (20x20 in), duct tape.</li>
            <li><strong>Assembly:</strong> Align filter airflow arrow facing into the intake (rear) of the fan. Tape all 4 borders hermetically.</li>
            <li><strong>Operation:</strong> Run on medium speed in closed bedrooms. Replaces commercial purifiers with 4.2 ACH clearance.</li>
            <li><strong>Filter Life:</strong> Replace every 3–4 months during North Indian winter smog season.</li>
          </ol>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1rem' }}>Room & Purifier Parameters</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
            <label>
              Length (m): <strong>{config.lengthM}</strong>
              <input type="range" min="2" max="10" step="0.5" value={config.lengthM} onChange={(e) => updateConfig({ lengthM: Number(e.target.value) })} style={{ width: '100%' }} />
            </label>
            <label>
              Width (m): <strong>{config.widthM}</strong>
              <input type="range" min="2" max="10" step="0.5" value={config.widthM} onChange={(e) => updateConfig({ widthM: Number(e.target.value) })} style={{ width: '100%' }} />
            </label>
            <label>
              Purifier CADR Rating: <strong>{config.cadrM3h} m³/h</strong>
              <input type="range" min="100" max="800" step="25" value={config.cadrM3h} onChange={(e) => updateConfig({ cadrM3h: Number(e.target.value) })} style={{ width: '100%' }} />
            </label>
            <label>
              Particulate Target Efficiency: <strong>{Math.round(config.targetEfficiency * 100)}%</strong>
              <input type="range" min="0.50" max="0.99" step="0.05" value={config.targetEfficiency} onChange={(e) => updateConfig({ targetEfficiency: Number(e.target.value) })} style={{ width: '100%' }} />
            </label>
          </div>
        </div>

        <div style={{ padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem' }}>Calculated Clearance Physics</h3>
          <div style={{ margin: '0.5rem 0' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Room Air Volume</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{cadrResult.volumeM3} m³</div>
          </div>
          <div style={{ margin: '0.5rem 0' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Air Changes per Hour (ACH)</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: cadrResult.achRate >= 4 ? 'var(--color-safe)' : 'var(--color-warning)' }}>
              {cadrResult.achRate} ACH {cadrResult.achRate >= 4 ? '✓ (Target ≥ 4 ACH)' : '⚠️ (Under-purified)'}
            </div>
          </div>
          <div style={{ margin: '0.5rem 0' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>90% Particle Clearance Time</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)' }}>
              {cadrResult.clearanceTimeMin} mins
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>
          Smart Window-Ventilation Schedule (Inversion Safe Windows)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem' }}>
          {ventWindows.slice(6, 22).map((w) => (
            <div
              key={w.startHour}
              style={{
                padding: '0.5rem',
                borderRadius: 'var(--radius)',
                textAlign: 'center',
                background: w.recommendation === 'open' ? '#dcfce7' : w.recommendation === 'partial' ? '#fef3c7' : '#fee2e2',
                border: `1px solid ${w.recommendation === 'open' ? '#86efac' : w.recommendation === 'partial' ? '#fde047' : '#fca5a5'}`,
                color: w.recommendation === 'open' ? '#166534' : w.recommendation === 'partial' ? '#854d0e' : '#991b1b',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{`${w.startHour}:00 - ${w.endHour}:00`}</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', margin: '0.2rem 0' }}>
                {w.recommendation}
              </div>
              <div style={{ fontSize: '0.7rem' }}>{w.outdoorAQI} AQI</div>
            </div>
          ))}
        </div>
      </div>

      <AccessibleTable
        caption="Room CADR clearance parameters and results"
        headers={['Parameter', 'Input Value', 'Result Metric']}
        rows={[
          ['Room Dimensions', `${config.lengthM}m x ${config.widthM}m x ${config.heightM}m`, `Volume: ${cadrResult.volumeM3} m3`],
          ['Purifier CADR', `${config.cadrM3h} m3/h`, `Air Changes: ${cadrResult.achRate} ACH`],
          ['Target Efficiency', `${Math.round(config.targetEfficiency * 100)}%`, `Clearance Time: ${cadrResult.clearanceTimeMin} mins`],
        ]}
      />
    </section>
  );
};
