import React from 'react';
import { TabId } from '../lib/types';

interface NavBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
}

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Hyperlocal Dashboard', icon: '📡' },
  { id: 'routine', label: 'Routine Optimizer', icon: '🧠' },
  { id: 'transit', label: 'Clean Router', icon: '🚇' },
  { id: 'iaq', label: 'IAQ & CADR Center', icon: '🍃' },
  { id: 'community', label: 'Community Action', icon: '🤝' },
];

export const NavBar: React.FC<NavBarProps> = ({
  activeTab,
  onTabChange,
  highContrast,
  onToggleHighContrast,
}) => {
  return (
    <nav
      aria-label="Main Application Navigation"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 0',
        borderBottom: '1px solid var(--color-border)',
        gap: '0.75rem',
      }}
    >
      <div
        role="tablist"
        aria-label="Feature Views"
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius)',
                border: '1px solid',
                borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
                background: isActive ? 'var(--color-primary)' : 'var(--color-surface)',
                color: isActive ? '#ffffff' : 'var(--color-text)',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.9rem',
                transition: 'all 0.15s ease-in-out',
              }}
            >
              <span aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onToggleHighContrast}
        aria-pressed={highContrast}
        aria-label={`Toggle high-contrast theme. Currently ${highContrast ? 'enabled' : 'disabled'}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          padding: '0.45rem 0.75rem',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-text)',
          fontSize: '0.85rem',
          fontWeight: 600,
        }}
      >
        <span aria-hidden="true">{highContrast ? '☀️' : '🌙'}</span>
        <span>{highContrast ? 'Normal Contrast' : 'High Contrast'}</span>
      </button>
    </nav>
  );
};
