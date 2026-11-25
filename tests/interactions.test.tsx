import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../src/App';

describe('Tier 4: User Interactions & Real-Time Simulation', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-high-contrast');
  });

  it('triggers Winter Smog Spike (+55 AQI) and displays ARIA live alert', async () => {
    render(<App />);

    const spikeBtn = screen.getByRole('button', { name: /simulate winter smog spike/i });
    expect(spikeBtn).toBeInTheDocument();

    fireEvent.click(spikeBtn);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Winter Smog Inversion Spike/i);
  });

  it('triggers Monsoon Breeze Cleansing (-60 AQI) and updates state', async () => {
    render(<App />);

    const monsoonBtn = screen.getByRole('button', { name: /simulate monsoon breeze cleansing/i });
    fireEvent.click(monsoonBtn);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Monsoon Breeze Cleansing/i);
  });

  it('resets baseline telemetry upon clicking Reset button', async () => {
    render(<App />);

    const spikeBtn = screen.getByRole('button', { name: /simulate winter smog spike/i });
    fireEvent.click(spikeBtn);
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    const resetBtn = screen.getByRole('button', { name: /↺ Reset/i });
    fireEvent.click(resetBtn);

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('switches between tabs and updates active aria-selected indicator', async () => {
    render(<App />);

    const routineTab = screen.getByRole('tab', { name: /routine optimizer/i });
    fireEvent.click(routineTab);

    expect(routineTab).toHaveAttribute('aria-selected', 'true');

    // Wait for lazy-loaded RoutineOptimizer to render
    const heading = await screen.findByRole('heading', {
      name: /GenAI Personalized Routine Optimizer/i,
    });
    expect(heading).toBeInTheDocument();
  });

  it('toggles WCAG 2.2 AA high-contrast theme and persists to localStorage', () => {
    render(<App />);

    const contrastBtn = screen.getByRole('button', { name: /toggle high-contrast theme/i });
    expect(contrastBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(contrastBtn);

    expect(document.documentElement.getAttribute('data-high-contrast')).toBe('true');
    expect(localStorage.getItem('pranapulse_high_contrast')).toBe('true');
    expect(contrastBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(contrastBtn);
    expect(document.documentElement.getAttribute('data-high-contrast')).toBe('false');
  });
});
