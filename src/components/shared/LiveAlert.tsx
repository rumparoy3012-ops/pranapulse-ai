import React from 'react';

interface LiveAlertProps {
  message: string | null;
  onDismiss?: () => void;
}

export const LiveAlert: React.FC<LiveAlertProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        margin: '1rem 0',
        padding: '0.85rem 1.25rem',
        borderRadius: 'var(--radius)',
        background: 'var(--color-surface)',
        borderLeft: '4px solid var(--color-warning)',
        boxShadow: 'var(--shadow)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span aria-hidden="true" style={{ fontSize: '1.25rem' }}>
          ⚡
        </span>
        <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{message}</span>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss alert"
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '1rem',
            color: 'var(--color-text-muted)',
            padding: '0.25rem 0.5rem',
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
};
