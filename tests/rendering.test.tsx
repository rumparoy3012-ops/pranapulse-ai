import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../src/App';
import { Sparkline } from '../src/components/shared/Sparkline';
import { AccessibleTable } from '../src/components/shared/AccessibleTable';
import { LiveAlert } from '../src/components/shared/LiveAlert';

describe('Tier 3: DOM Rendering & WCAG 2.2 AA Accessibility', () => {
  it('renders required semantic HTML5 landmarks: <header>, <nav>, <main>, <section>', () => {
    const { container } = render(<App />);

    expect(container.querySelector('header')).toBeInTheDocument();
    expect(container.querySelector('nav')).toBeInTheDocument();
    expect(container.querySelector('main#main-content')).toBeInTheDocument();
    expect(container.querySelector('section')).toBeInTheDocument();
  });

  it('provides an accessible skip-link to main content', () => {
    render(<App />);
    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');
  });

  it('renders tablist and tabs with proper ARIA attributes', () => {
    render(<App />);
    const tablist = screen.getByRole('tablist', { name: /feature views/i });
    expect(tablist).toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(5);

    // Initial default tab is Dashboard
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'false');
  });

  it('pairs native SVG graphics with role="img", aria-labelledby and .sr-only table twins', () => {
    const data = [10, 25, 40, 30, 50];
    const { container } = render(
      <div>
        <Sparkline data={data} label="Delhi Anand Vihar PM2.5" />
        <AccessibleTable
          caption="Delhi Anand Vihar PM2.5 data twin"
          headers={['Index', 'Concentration']}
          rows={data.map((v, i) => [i, v])}
        />
      </div>
    );

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute('aria-labelledby');

    const table = container.querySelector('table.sr-only');
    expect(table).toBeInTheDocument();
    expect(screen.getByText('Delhi Anand Vihar PM2.5 data twin')).toBeInTheDocument();
  });

  it('renders ARIA live regions with role="alert" and assertive priority for smog events', () => {
    render(<LiveAlert message="Winter Smog Spike Inversion Alert Active" />);
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveAttribute('aria-live', 'assertive');
    expect(screen.getByText(/Winter Smog Spike Inversion Alert Active/i)).toBeInTheDocument();
  });
});
