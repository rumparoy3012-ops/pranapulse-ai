import { describe, it, expect } from 'vitest';
import { dijkstraLowestExposure, computeSegmentDose, TRANSIT_MODES } from '../src/lib/routeGraph';
import { CORRIDORS } from '../src/lib/corridorData';

describe('Tier 2: Clean-Corridor Transit Routing & Exposure Graph', () => {
  const origin = CORRIDORS[1]; // Delhi Anand Vihar (high PM2.5 = 220)
  const destination = CORRIDORS[0]; // Kolkata Sec 5 (PM2.5 = 85)

  it('computes segment inhaled particulate dose in micrograms accurately', () => {
    // PM2.5 = 100 ug/m3, BR = 10 L/min (= 0.01 m3/min), EF = 0.3, duration = 30 min
    // Dose = 100 * 0.01 * 0.3 * 30 = 9.0 ug
    const dose = computeSegmentDose(100, 10, 0.3, 30);
    expect(dose).toBe(9.0);
  });

  it('ranks Metro as the lowest cumulative exposure route compared to open-air modes', () => {
    const routes = dijkstraLowestExposure(origin, destination, 15);
    expect(routes).toHaveLength(5);

    // Sorted by totalDose ascending
    expect(routes[0].mode).toBe('metro');
    expect(routes[0].totalDose).toBeLessThan(routes[routes.length - 1].totalDose);

    const metro = routes.find((r) => r.mode === 'metro')!;
    const walking = routes.find((r) => r.mode === 'walking')!;
    const cycling = routes.find((r) => r.mode === 'cycling')!;

    // Walking and cycling have open-air exposure factor 1.0 + higher breathing exertion
    expect(walking.totalDose).toBeGreaterThan(metro.totalDose * 2);
    expect(cycling.totalDose).toBeGreaterThan(metro.totalDose * 2);
  });

  it('incorporates multi-segment waypoints with duration and distance partitioning', () => {
    const routes = dijkstraLowestExposure(origin, destination, 10);
    const metroRoute = routes[0];

    expect(metroRoute.segments).toHaveLength(3);
    const totalDist = metroRoute.segments.reduce((acc, s) => acc + s.distanceKm, 0);
    expect(totalDist).toBeCloseTo(10, 1);

    const segmentDoseSum = metroRoute.segments.reduce((acc, s) => acc + s.dose, 0);
    expect(metroRoute.totalDose).toBeCloseTo(segmentDoseSum, 1);
  });

  it('contains valid mode profiles across all 5 supported urban transit categories', () => {
    expect(TRANSIT_MODES.metro.exposureFactor).toBe(0.15);
    expect(TRANSIT_MODES.eBus.exposureFactor).toBe(0.30);
    expect(TRANSIT_MODES.cngAuto.exposureFactor).toBe(0.70);
    expect(TRANSIT_MODES.cycling.exposureFactor).toBe(1.00);
    expect(TRANSIT_MODES.walking.exposureFactor).toBe(1.00);

    expect(TRANSIT_MODES.cycling.breathingRate).toBeGreaterThan(TRANSIT_MODES.metro.breathingRate);
  });
});
