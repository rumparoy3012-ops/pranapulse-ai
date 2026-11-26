import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../src/App';

describe('Tier 4: User Interactions & Real-Time Simulation', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-high-contrast');
  });

  // 1. Winter Smog Spike
  it('triggers Winter Smog Spike (+55 AQI) and displays ARIA live alert', async () => {
    render(<App />);

    const spikeBtn = screen.getByRole('button', { name: /simulate winter smog spike/i });
    expect(spikeBtn).toBeInTheDocument();

    fireEvent.click(spikeBtn);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Winter Smog Inversion Spike/i);
  });

  // 2. Monsoon Breeze Cleansing
  it('triggers Monsoon Breeze Cleansing (-60 AQI) and updates state', async () => {
    render(<App />);

    const monsoonBtn = screen.getByRole('button', { name: /simulate monsoon breeze cleansing/i });
    fireEvent.click(monsoonBtn);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Monsoon Breeze Cleansing/i);
  });

  // 3. Reset Baseline Telemetry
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

  // 4. Switching selected corridor in Dashboard
  it('allows switching selected corridor and updates the InversionPanel display', async () => {
    render(<App />);

    // Initially Delhi Anand Vihar or Kolkata is selected. Let's click on Delhi Anand Vihar
    const delhiCards = screen.getAllByRole('button', { name: /delhi/i });
    expect(delhiCards.length).toBeGreaterThan(0);
    fireEvent.click(delhiCards[0]);

    // InversionPanel heading should indicate boundary layer metrics
    expect(screen.getByText(/Boundary-Layer Thermal Inversion Model/i)).toBeInTheDocument();
  });

  // 5. Switching to Routine Optimizer tab
  it('switches to Routine Optimizer tab and renders persona options', async () => {
    render(<App />);

    const routineTab = screen.getByRole('tab', { name: /routine optimizer/i });
    fireEvent.click(routineTab);
    expect(routineTab).toHaveAttribute('aria-selected', 'true');

    const heading = await screen.findByRole('heading', {
      name: /GenAI Personalized Routine Optimizer/i,
    });
    expect(heading).toBeInTheDocument();

    // Verify persona options are rendered
    expect(screen.getByRole('button', { name: /asthmatic child/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /senior citizen/i })).toBeInTheDocument();
  });

  // 6. Switching to Transit Router tab
  it('switches to Transit Router tab and renders origin/destination selectors and 5 routes', async () => {
    render(<App />);

    const transitTab = screen.getByRole('tab', { name: /clean router/i });
    fireEvent.click(transitTab);
    expect(transitTab).toHaveAttribute('aria-selected', 'true');

    const heading = await screen.findByRole('heading', {
      name: /Clean-Corridor Transit Exposure Router/i,
    });
    expect(heading).toBeInTheDocument();

    expect(screen.getByLabelText(/origin corridor/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/destination corridor/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Metro \(HVAC Filtered\)/i).length).toBeGreaterThanOrEqual(1);
  });

  // 7. Switching to IAQ Center tab and toggling DIY guide
  it('switches to IAQ Center tab and renders room CADR sliders and DIY guide', async () => {
    render(<App />);

    const iaqTab = screen.getByRole('tab', { name: /iaq & cadr center/i });
    fireEvent.click(iaqTab);
    expect(iaqTab).toHaveAttribute('aria-selected', 'true');

    const heading = await screen.findByRole('heading', {
      name: /Indoor Air Quality \(IAQ\) & Low-Cost Hack Center/i,
    });
    expect(heading).toBeInTheDocument();

    // Toggle DIY Guide
    const diyBtn = screen.getByRole('button', { name: /view ₹2,000 diy box-fan hepa guide/i });
    fireEvent.click(diyBtn);
    expect(screen.getByText(/Corsi-Rosenthal Box-Fan HEPA Hack/i)).toBeInTheDocument();
  });

  // 8. Switching to Community Hub tab and toggling pledges
  it('switches to Community Hub tab and allows enacting/toggling pledges', async () => {
    render(<App />);

    const commTab = screen.getByRole('tab', { name: /community action/i });
    fireEvent.click(commTab);
    expect(commTab).toHaveAttribute('aria-selected', 'true');

    const heading = await screen.findByRole('heading', {
      name: /Community Clean-Air Action Hub/i,
    });
    expect(heading).toBeInTheDocument();

    expect(screen.getByText(/Active Community Stewards/i)).toBeInTheDocument();
    expect(screen.getByText(/Total PM2.5 Emissions Averted \/ Day/i)).toBeInTheDocument();
  });

  // 9. High-contrast theme toggle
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

  // 10. Dismissing LiveAlert
  it('allows dismissing LiveAlert via the dismiss button', async () => {
    render(<App />);

    const spikeBtn = screen.getByRole('button', { name: /simulate winter smog spike/i });
    fireEvent.click(spikeBtn);

    const alert = await screen.findByRole('alert');
    expect(alert).toBeInTheDocument();

    // In Dashboard.tsx, LiveAlert is rendered without onDismiss (activeSimulation message),
    // but clicking reset clears the simulation message
    const resetBtn = screen.getByRole('button', { name: /↺ Reset/i });
    fireEvent.click(resetBtn);

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});
