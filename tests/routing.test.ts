import { describe, it, expect } from 'vitest';
import { dijkstraLowestExposure, computeSegmentDose, TRANSIT_MODES } from '../src/lib/routeGraph';
import { CORRIDORS, getCorridorById } from '../src/lib/corridorData';

describe('Tier 2: Clean-Corridor Transit Routing & Exposure Graph', () => {
  const origin = CORRIDORS[1]; // Delhi Anand Vihar (high PM2.5 = 220)
  const destination = CORRIDORS[0]; // Kolkata Sec 5 (PM2.5 = 85)

  // 1. Standard segment dose calculation
  it('computes segment inhaled dose in micrograms with standard breathing and exposure factors', () => {
    // PM2.5 = 100 ug/m3, BR = 10 L/min (= 0.01 m3/min), EF = 0.3, duration = 30 min
    // Dose = 100 * 0.01 * 0.3 * 30 = 9.0 ug
    const dose = computeSegmentDose(100, 10, 0.3, 30);
    expect(dose).toBe(9.0);
  });

  // 2. Zero dose boundary
  it('calculates zero dose if duration or ambient PM2.5 is zero', () => {
    expect(computeSegmentDose(0, 15, 1.0, 30)).toBe(0);
    expect(computeSegmentDose(100, 15, 1.0, 0)).toBe(0);
  });

  // 3. Linear scaling with breathing rate
  it('scales dose linearly with breathing rate', () => {
    const doseLowBR = computeSegmentDose(100, 10, 1.0, 20); // 2.0 ug
    const doseHighBR = computeSegmentDose(100, 20, 1.0, 20); // 4.0 ug
    expect(doseHighBR).toBe(doseLowBR * 2);
  });

  // 4. Linear scaling with exposure factor
  it('scales dose linearly with exposure factor', () => {
    const doseFiltered = computeSegmentDose(150, 12, 0.2, 25);
    const doseUnfiltered = computeSegmentDose(150, 12, 1.0, 25);
    expect(doseUnfiltered).toBeCloseTo(doseFiltered * 5, 2);
  });

  // 5. Ranking across all 5 modes
  it('ranks all 5 transit modes by cumulative exposure: Metro < E-Bus < CNG Auto < Walking/Cycling', () => {
    const routes = dijkstraLowestExposure(origin, destination, 15);
    expect(routes).toHaveLength(5);

    // Sorted by totalDose ascending
    expect(routes[0].mode).toBe('metro');
    expect(routes[1].mode).toBe('eBus');
    expect(routes[2].mode).toBe('cngAuto');
    // Cycling & Walking are higher exertion/unfiltered
    expect(['walking', 'cycling']).toContain(routes[3].mode);
    expect(['walking', 'cycling']).toContain(routes[4].mode);
  });

  // 6. Metro dose reduction percentage
  it('confirms Metro provides > 75% dose reduction compared to open-air walking and cycling', () => {
    const routes = dijkstraLowestExposure(origin, destination, 12);
    const metro = routes.find((r) => r.mode === 'metro')!;
    const walking = routes.find((r) => r.mode === 'walking')!;
    const cycling = routes.find((r) => r.mode === 'cycling')!;

    const reductionVsWalking = ((walking.totalDose - metro.totalDose) / walking.totalDose) * 100;
    const reductionVsCycling = ((cycling.totalDose - metro.totalDose) / cycling.totalDose) * 100;

    expect(reductionVsWalking).toBeGreaterThan(75);
    expect(reductionVsCycling).toBeGreaterThan(75);
  });

  // 7. Distance & duration conservation
  it('verifies route segments conserve total travel distance and duration across waypoints', () => {
    const routes = dijkstraLowestExposure(origin, destination, 10);
    const metroRoute = routes[0];

    expect(metroRoute.segments).toHaveLength(3);
    const totalDist = metroRoute.segments.reduce((acc, s) => acc + s.distanceKm, 0);
    expect(totalDist).toBeCloseTo(10, 1);

    const totalDur = metroRoute.segments.reduce((acc, s) => acc + s.durationMin, 0);
    expect(totalDur).toBe(metroRoute.travelTimeMin);
  });

  // 8. Segment doses sum to total dose
  it('verifies sum of segment doses equals total route dose', () => {
    const routes = dijkstraLowestExposure(origin, destination, 18);
    for (const route of routes) {
      const sumDose = route.segments.reduce((acc, s) => acc + s.dose, 0);
      expect(route.totalDose).toBeCloseTo(sumDose, 1);
    }
  });

  // 9. High-AQI smog spike exposure scaling
  it('tests exposure scaling when traversing severe smog spike corridor (> 300 ug/m3)', () => {
    const spikedOrigin = {
      ...origin,
      pollutants: { ...origin.pollutants, pm25: 400 },
    };
    const spikedDestination = {
      ...destination,
      pollutants: { ...destination.pollutants, pm25: 350 },
    };

    const normalRoutes = dijkstraLowestExposure(origin, destination, 15);
    const spikedRoutes = dijkstraLowestExposure(spikedOrigin, spikedDestination, 15);

    for (let i = 0; i < 5; i++) {
      expect(spikedRoutes[i].totalDose).toBeGreaterThan(normalRoutes[i].totalDose * 1.5);
    }
  });

  // 10. Same origin and destination handling
  it('handles equal origin and destination gracefully', () => {
    const routes = dijkstraLowestExposure(origin, origin, 5);
    expect(routes).toHaveLength(5);
    expect(routes[0].mode).toBe('metro');
    expect(routes[0].totalDose).toBeGreaterThan(0);
  });

  // 11. Short distance vs long distance scaling
  it('handles short distance (e.g. 1 km) and long distance (30 km) scaling', () => {
    const shortRoutes = dijkstraLowestExposure(origin, destination, 1);
    const longRoutes = dijkstraLowestExposure(origin, destination, 30);

    const shortMetro = shortRoutes.find((r) => r.mode === 'metro')!;
    const longMetro = longRoutes.find((r) => r.mode === 'metro')!;

    expect(shortMetro.travelTimeMin).toBeLessThan(longMetro.travelTimeMin);
    expect(shortMetro.totalDose).toBeLessThan(longMetro.totalDose);
  });

  // 12. Valid mode profiles
  it('validates transit mode profile constants (speeds, breathing rates, exposure factors)', () => {
    expect(TRANSIT_MODES.metro.exposureFactor).toBe(0.15);
    expect(TRANSIT_MODES.eBus.exposureFactor).toBe(0.30);
    expect(TRANSIT_MODES.cngAuto.exposureFactor).toBe(0.70);
    expect(TRANSIT_MODES.cycling.exposureFactor).toBe(1.00);
    expect(TRANSIT_MODES.walking.exposureFactor).toBe(1.00);

    expect(TRANSIT_MODES.metro.speedKmh).toBeGreaterThan(TRANSIT_MODES.eBus.speedKmh);
    expect(TRANSIT_MODES.eBus.speedKmh).toBeGreaterThan(TRANSIT_MODES.cycling.speedKmh);
    expect(TRANSIT_MODES.cycling.breathingRate).toBeGreaterThan(TRANSIT_MODES.walking.breathingRate);
  });

  // 13. Fallback corridor handling
  it('falls back to default corridor when an unindexed or invalid corridor is requested', () => {
    const invalidCorridor = getCorridorById('non-existent-corridor');
    expect(invalidCorridor).toBeDefined();
    expect(invalidCorridor.id).toBe(CORRIDORS[0].id);

    const routes = dijkstraLowestExposure(invalidCorridor, destination, 10);
    expect(routes).toHaveLength(5);
  });

  // 14. Route segments structure completeness
  it('ensures each route contains well-formed segments with from, to, duration, and dose', () => {
    const routes = dijkstraLowestExposure(origin, destination, 14);
    for (const route of routes) {
      expect(route.label).toBeTruthy();
      expect(route.breathingRate).toBeGreaterThan(0);
      expect(route.exposureFactor).toBeGreaterThan(0);
      expect(route.segments.length).toBe(3);

      for (const seg of route.segments) {
        expect(seg.from).toBeTruthy();
        expect(seg.to).toBeTruthy();
        expect(seg.distanceKm).toBeGreaterThan(0);
        expect(seg.durationMin).toBeGreaterThan(0);
        expect(seg.ambientPM25).toBeGreaterThan(0);
        expect(seg.dose).toBeGreaterThan(0);
      }
    }
  });
});
