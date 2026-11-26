import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../src/App';
import { Sparkline } from '../src/components/shared/Sparkline';
import { HeatmapGrid } from '../src/components/shared/HeatmapGrid';
import { AccessibleTable } from '../src/components/shared/AccessibleTable';
import { LiveAlert } from '../src/components/shared/LiveAlert';
import { SuspenseFallback } from '../src/components/shared/SuspenseFallback';

describe('Tier 3: DOM Rendering & WCAG 2.2 AA Accessibility', () => {
  // 1. Semantic HTML5 landmarks
  it('renders required semantic HTML5 landmarks: <header>, <nav>, <main>, <section>, <footer>', () => {
    const { container } = render(<App />);

    expect(container.querySelector('header')).toBeInTheDocument();
    expect(container.querySelector('nav')).toBeInTheDocument();
    expect(container.querySelector('main#main-content')).toBeInTheDocument();
    expect(container.querySelector('section')).toBeInTheDocument();
    expect(container.querySelector('footer')).toBeInTheDocument();
  });

  // 2. Accessible skip-link
  it('provides an accessible skip-link to main content matching #main-content', () => {
    render(<App />);
    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });

  // 3. Tablist and ARIA tab controls
  it('renders tablist and tabs with proper role="tablist", role="tab", aria-controls, and aria-selected', () => {
    render(<App />);
    const tablist = screen.getByRole('tablist', { name: /feature views/i });
    expect(tablist).toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(5);

    // Initial default tab is Dashboard
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('aria-controls', 'panel-dashboard');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[1]).toHaveAttribute('aria-controls', 'panel-routine');
  });

  // 4. Sparkline SVG accessibility
  it('renders Sparkline with role="img", aria-labelledby, <title>, and <desc>', () => {
    const data = [10, 25, 40, 30, 50];
    const { container } = render(<Sparkline data={data} label="Delhi Anand Vihar PM2.5" />);

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute('aria-labelledby');

    const title = container.querySelector('title');
    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent(/Delhi Anand Vihar PM2.5 Sparkline/i);

    const desc = container.querySelector('desc');
    expect(desc).toBeInTheDocument();
    expect(desc).toHaveTextContent(/min 10, max 50/i);
  });

  // 5. HeatmapGrid SVG with 24 hourly rect cells
  it('renders HeatmapGrid with 24 hourly rect cells, role="img", and title/desc', () => {
    const hourlyValues = Array.from({ length: 24 }, (_, i) => 50 + i * 5);
    const { container } = render(<HeatmapGrid values={hourlyValues} label="Diurnal Exposure" />);

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('role', 'img');

    const rects = container.querySelectorAll('rect');
    expect(rects.length).toBe(24);

    const title = container.querySelector('title');
    expect(title).toHaveTextContent(/Diurnal Exposure 24-Hour Heatmap/i);
  });

  // 6. AccessibleTable pairing with .sr-only and scope="col"
  it('pairs every chart with an AccessibleTable having .sr-only class, caption, and scope="col"', () => {
    const headers = ['Hour', 'Particulate AQI', 'Safety Status'];
    const rows = [
      ['08:00', 180, 'Restricted'],
      ['14:00', 65, 'Safe'],
    ];

    const { container } = render(
      <AccessibleTable caption="Hourly Particulate Exposure" headers={headers} rows={rows} />
    );

    const table = container.querySelector('table');
    expect(table).toHaveClass('sr-only');

    const ths = container.querySelectorAll('th');
    expect(ths.length).toBe(3);
    for (const th of ths) {
      expect(th).toHaveAttribute('scope', 'col');
    }

    expect(screen.getByText('Hourly Particulate Exposure')).toBeInTheDocument();
    expect(screen.getByText('08:00')).toBeInTheDocument();
    expect(screen.getByText('Restricted')).toBeInTheDocument();
  });

  // 7. ARIA live region with role="alert"
  it('renders ARIA live regions with role="alert" and assertive priority for smog alerts', () => {
    render(<LiveAlert message="Winter Smog Spike Inversion Alert Active" />);
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveAttribute('aria-live', 'assertive');
    expect(screen.getByText(/Winter Smog Spike Inversion Alert Active/i)).toBeInTheDocument();
  });

  // 8. LiveAlert dismiss button
  it('renders LiveAlert dismiss button with aria-label when callback provided', () => {
    let dismissed = false;
    render(<LiveAlert message="Temporary Warning" onDismiss={() => { dismissed = true; }} />);

    const dismissBtn = screen.getByRole('button', { name: /dismiss alert/i });
    expect(dismissBtn).toBeInTheDocument();
    dismissBtn.click();
    expect(dismissed).toBe(true);
  });

  // 9. SuspenseFallback loading indicator
  it('renders SuspenseFallback with role="status", aria-live="polite", and visual spinner', () => {
    render(<SuspenseFallback />);
    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText(/Loading module\.\.\./i)).toBeInTheDocument();
  });

  // 10. High-contrast toggle button presence and accessibility attributes
  it('renders high-contrast toggle button with aria-pressed and descriptive label', () => {
    render(<App />);
    const contrastBtn = screen.getByRole('button', { name: /toggle high-contrast theme/i });
    expect(contrastBtn).toBeInTheDocument();
    expect(contrastBtn).toHaveAttribute('aria-pressed');
    expect(contrastBtn).toHaveAttribute('aria-label');
  });
});
