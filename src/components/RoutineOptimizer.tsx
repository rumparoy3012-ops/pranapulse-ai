import React from 'react';
import { useRoutineOptimizer } from '../hooks/useRoutineOptimizer';
import { PersonaId } from '../lib/types';
import { HeatmapGrid } from './shared/HeatmapGrid';
import { AccessibleTable } from './shared/AccessibleTable';

interface RoutineOptimizerProps {
  currentAQI?: number;
  corridorName?: string;
}

export const RoutineOptimizer: React.FC<RoutineOptimizerProps> = ({
  currentAQI = 165,
  corridorName = 'Delhi Anand Vihar',
}) => {
  const {
    personas,
    selectedPersonaId,
    setSelectedPersonaId,
    activePersona,
    schedule,
    summary,
    loading,
    isFallback,
    refreshSchedule,
  } = useRoutineOptimizer(currentAQI, corridorName);

  const hourlyAQIs = schedule.map((s) => s.aqi);

  return (
    <section aria-labelledby="routine-heading" style={{ padding: '1rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 id="routine-heading" style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
            GenAI Personalized Routine Optimizer
          </h2>
          <p style={{ color: 'var(--color-text-muted)', margin: '0.25rem 0 0' }}>
            Tailored exposure minimization schedules powered by Gemini 2.5 Flash with deterministic offline heuristics.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {isFallback && (
            <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', borderRadius: '4px', background: '#fef3c7', color: '#92400e', fontWeight: 600 }}>
              🛡️ Zero-Crash Deterministic Fallback Active
            </span>
          )}
          <button
            onClick={() => void refreshSchedule()}
            disabled={loading}
            style={{ padding: '0.45rem 0.85rem', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', fontSize: '0.85rem', fontWeight: 600 }}
          >
            {loading ? 'Synthesizing...' : '🔄 Re-optimize'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: '1rem 0' }}>
        {personas.map((p) => {
          const isSelected = p.id === selectedPersonaId;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPersonaId(p.id as PersonaId)}
              aria-pressed={isSelected}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1rem',
                borderRadius: 'var(--radius)',
                border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                background: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                color: isSelected ? '#ffffff' : 'var(--color-text)',
                fontWeight: isSelected ? 600 : 500,
                fontSize: '0.85rem',
              }}
            >
              <span>{p.icon}</span>
              <span>{p.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{ padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
            24-Hour Diurnal Exposure Heatmap & Solar Convection Window
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 600 }}>
            ☀️ Safe Solar Convection Window: 1:00 PM – 4:00 PM
          </span>
        </div>
        <HeatmapGrid values={hourlyAQIs} label={`${activePersona.label} 24h routine`} />
      </div>

      <div style={{ padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)', marginBottom: '1rem' }}>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text)' }}>{summary}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
        {schedule.slice(6, 22).map((slot) => {
          const isSolar = slot.hour >= 13 && slot.hour <= 16;
          return (
            <div
              key={slot.hour}
              style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius)',
                background: isSolar ? '#f0fdfa' : 'var(--color-surface)',
                border: isSolar ? '1.5px solid var(--color-primary-light)' : '1px solid var(--color-border)',
                borderLeft: `4px solid ${slot.safe ? 'var(--color-safe)' : 'var(--color-danger)'}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                <span>{`${slot.hour}:00 - ${slot.hour + 1}:00`}</span>
                <span style={{ color: slot.safe ? 'var(--color-safe)' : 'var(--color-danger)' }}>
                  {slot.aqi} AQI • {slot.safe ? 'SAFE' : 'RESTRICTED'}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', marginTop: '0.35rem', color: 'var(--color-text)' }}>
                {slot.activity}
              </div>
              {slot.warning && (
                <div style={{ fontSize: '0.75rem', color: 'var(--color-danger)', marginTop: '0.25rem', fontWeight: 500 }}>
                  ⚠️ {slot.warning}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AccessibleTable
        caption={`Hourly routine guidance for ${activePersona.label}`}
        headers={['Hour', 'Status', 'Estimated AQI', 'Activity Guideline', 'Warning']}
        rows={schedule.map((s) => [`${s.hour}:00`, s.safe ? 'SAFE' : 'RESTRICTED', s.aqi, s.activity, s.warning ?? 'None'])}
      />
    </section>
  );
};
