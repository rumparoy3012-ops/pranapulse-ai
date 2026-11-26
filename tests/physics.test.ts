import { describe, it, expect } from 'vitest';
import {
  computeAQISubIndex,
  computeOverallAQI,
  modelInversion,
  applySimulatorDelta,
} from '../src/lib/smogPhysics';
import { computeClearanceTime, recommendVentilationWindows } from '../src/lib/cadrCalculator';
import { CORRIDORS, getCorridorById } from '../src/lib/corridorData';

describe('Tier 1: Smog Physics & Atmospheric Math', () => {
  // 1. PM2.5 Good and Moderate boundaries
  it('interpolates PM2.5 at Good and Moderate boundaries (0, 12.0, 12.1, 35.4)', () => {
    expect(computeAQISubIndex('pm25', 0)).toBe(0);
    expect(computeAQISubIndex('pm25', 12.0)).toBe(50);
    expect(computeAQISubIndex('pm25', 12.1)).toBe(51);
    expect(computeAQISubIndex('pm25', 35.4)).toBe(100);
  });

  // 2. PM2.5 USG, Unhealthy, Very Unhealthy, Hazardous boundaries
  it('interpolates PM2.5 at USG, Unhealthy, Very Unhealthy, and Hazardous boundaries', () => {
    expect(computeAQISubIndex('pm25', 35.5)).toBe(101);
    expect(computeAQISubIndex('pm25', 55.4)).toBe(150);
    expect(computeAQISubIndex('pm25', 55.5)).toBe(151);
    expect(computeAQISubIndex('pm25', 150.4)).toBe(200);
    expect(computeAQISubIndex('pm25', 150.5)).toBe(201);
    expect(computeAQISubIndex('pm25', 250.4)).toBe(300);
    expect(computeAQISubIndex('pm25', 250.5)).toBe(301);
    expect(computeAQISubIndex('pm25', 500.4)).toBe(500);
  });

  // 3. PM2.5 out-of-range clamping
  it('clamps PM2.5 concentrations exceeding maximum breakpoint (500.4+ ug/m3) to 500 AQI', () => {
    expect(computeAQISubIndex('pm25', 500.5)).toBe(500);
    expect(computeAQISubIndex('pm25', 999.0)).toBe(500);
  });

  // 4. PM10 breakpoint ranges
  it('interpolates PM10 across all breakpoint ranges (0-54 Good to 425-604 Hazardous)', () => {
    expect(computeAQISubIndex('pm10', 0)).toBe(0);
    expect(computeAQISubIndex('pm10', 54)).toBe(50);
    expect(computeAQISubIndex('pm10', 55)).toBe(51);
    expect(computeAQISubIndex('pm10', 154)).toBe(100);
    expect(computeAQISubIndex('pm10', 155)).toBe(101);
    expect(computeAQISubIndex('pm10', 254)).toBe(150);
    expect(computeAQISubIndex('pm10', 255)).toBe(151);
    expect(computeAQISubIndex('pm10', 354)).toBe(200);
    expect(computeAQISubIndex('pm10', 355)).toBe(201);
    expect(computeAQISubIndex('pm10', 424)).toBe(300);
    expect(computeAQISubIndex('pm10', 425)).toBe(301);
    expect(computeAQISubIndex('pm10', 604)).toBe(500);
  });

  // 5. PM10 out-of-range clamping
  it('clamps PM10 above 604 ug/m3 to 500 AQI', () => {
    expect(computeAQISubIndex('pm10', 605)).toBe(500);
    expect(computeAQISubIndex('pm10', 1200)).toBe(500);
  });

  // 6. NO2 breakpoint ranges
  it('interpolates NO2 across all 1-hour breakpoint ranges (0-53 Good to 650-1249 Very Unhealthy)', () => {
    expect(computeAQISubIndex('no2', 0)).toBe(0);
    expect(computeAQISubIndex('no2', 53)).toBe(50);
    expect(computeAQISubIndex('no2', 54)).toBe(51);
    expect(computeAQISubIndex('no2', 100)).toBe(100);
    expect(computeAQISubIndex('no2', 101)).toBe(101);
    expect(computeAQISubIndex('no2', 360)).toBe(150);
    expect(computeAQISubIndex('no2', 361)).toBe(151);
    expect(computeAQISubIndex('no2', 649)).toBe(200);
    expect(computeAQISubIndex('no2', 650)).toBe(201);
    expect(computeAQISubIndex('no2', 1249)).toBe(300);
  });

  // 7. NO2 out-of-range clamping
  it('clamps NO2 above 1249 ppb to 300 AQI', () => {
    expect(computeAQISubIndex('no2', 1250)).toBe(300);
    expect(computeAQISubIndex('no2', 2000)).toBe(300);
  });

  // 8. O3 breakpoint ranges
  it('interpolates O3 across all 8-hour breakpoint ranges (0-54 Good to 106-200 Very Unhealthy)', () => {
    expect(computeAQISubIndex('o3', 0)).toBe(0);
    expect(computeAQISubIndex('o3', 54)).toBe(50);
    expect(computeAQISubIndex('o3', 55)).toBe(51);
    expect(computeAQISubIndex('o3', 70)).toBe(100);
    expect(computeAQISubIndex('o3', 71)).toBe(101);
    expect(computeAQISubIndex('o3', 85)).toBe(150);
    expect(computeAQISubIndex('o3', 86)).toBe(151);
    expect(computeAQISubIndex('o3', 105)).toBe(200);
    expect(computeAQISubIndex('o3', 106)).toBe(201);
    expect(computeAQISubIndex('o3', 200)).toBe(300);
  });

  // 9. O3 out-of-range clamping
  it('clamps O3 above 200 ppb to 300 AQI', () => {
    expect(computeAQISubIndex('o3', 201)).toBe(300);
    expect(computeAQISubIndex('o3', 500)).toBe(300);
  });

  // 10. CO breakpoint ranges
  it('interpolates CO across all 8-hour breakpoint ranges (0-4.4 Good to 15.5-30.4 Very Unhealthy)', () => {
    expect(computeAQISubIndex('co', 0)).toBe(0);
    expect(computeAQISubIndex('co', 4.4)).toBe(50);
    expect(computeAQISubIndex('co', 4.5)).toBe(51);
    expect(computeAQISubIndex('co', 9.4)).toBe(100);
    expect(computeAQISubIndex('co', 9.5)).toBe(101);
    expect(computeAQISubIndex('co', 12.4)).toBe(150);
    expect(computeAQISubIndex('co', 12.5)).toBe(151);
    expect(computeAQISubIndex('co', 15.4)).toBe(200);
    expect(computeAQISubIndex('co', 15.5)).toBe(201);
    expect(computeAQISubIndex('co', 30.4)).toBe(300);
  });

  // 11. CO out-of-range clamping and unknown pollutant guard
  it('clamps CO above 30.4 ppm to 300 AQI and returns 0 for negative/unknown pollutants', () => {
    expect(computeAQISubIndex('co', 35)).toBe(300);
    expect(computeAQISubIndex('so2', 100)).toBe(0);
    expect(computeAQISubIndex('unknown', 50)).toBe(0);
  });

  // 12. Dominant pollutant and category assignment
  it('identifies dominant pollutant and assigns EPA AQI category correctly across various scenarios', () => {
    // Good (<= 50)
    const good = computeOverallAQI({ pm25: 5, pm10: 10, no2: 10, o3: 10, co: 0.5 });
    expect(good.category).toBe('Good');
    expect(good.overall).toBeLessThanOrEqual(50);

    // Moderate (51-100)
    const moderate = computeOverallAQI({ pm25: 25, pm10: 40, no2: 20, o3: 20, co: 1 });
    expect(moderate.category).toBe('Moderate');

    // USG (101-150)
    const usg = computeOverallAQI({ pm25: 45, pm10: 60, no2: 30, o3: 20, co: 1 });
    expect(usg.category).toBe('Unhealthy for Sensitive Groups');

    // Unhealthy (151-200)
    const unhealthy = computeOverallAQI({ pm25: 100, pm10: 100, no2: 50, o3: 30, co: 2 });
    expect(unhealthy.category).toBe('Unhealthy');

    // Very Unhealthy (201-300)
    const veryUnhealthy = computeOverallAQI({ pm25: 200, pm10: 250, no2: 80, o3: 40, co: 3 });
    expect(veryUnhealthy.category).toBe('Very Unhealthy');

    // Hazardous (> 300)
    const hazardous = computeOverallAQI({ pm25: 350, pm10: 500, no2: 100, o3: 50, co: 5 });
    expect(hazardous.category).toBe('Hazardous');
  });

  // 13. Boundary-layer thermal inversion edge cases: strong cap + stagnant wind
  it('models strong thermal inversion with stagnant wind (< 6 km/h) yielding high concentration multiplier', () => {
    const delhi = CORRIDORS.find((c) => c.id === 'delhi-anand-vihar')!;
    const inversion = modelInversion(delhi);

    expect(inversion.lapseRate).toBe(3.0); // upper (25) - ground (22)
    expect(inversion.isInversion).toBe(true);
    expect(inversion.stagnationFactor).toBe(2.5); // 5 / 2 km/h
    expect(inversion.concentrationMultiplier).toBeGreaterThan(1.5);
  });

  // 14. Normal lapse rate (convective dispersion)
  it('models negative lapse rate (convective dispersion) yielding multiplier of 1.0', () => {
    const blr = CORRIDORS.find((c) => c.id === 'bengaluru-whitefield')!;
    const normal = modelInversion(blr);

    expect(normal.lapseRate).toBe(-3.0); // upper (21) - ground (24)
    expect(normal.isInversion).toBe(false);
    expect(normal.concentrationMultiplier).toBe(1.0);
  });

  // 15. Near-zero wind speed guard
  it('handles zero or near-zero wind speed gracefully with safe minimum wind clamp', () => {
    const stagnantCorridor = {
      id: 'stagnant-valley',
      name: 'Trapped Basin',
      city: 'Industrial Basin',
      pollutants: { pm25: 150, pm10: 200, no2: 50, o3: 30, co: 2.0 },
      temperature: 15,
      windSpeed: 0.1, // Near zero
      upperTemperature: 20, // +5C inversion
    };
    const result = modelInversion(stagnantCorridor);
    expect(result.isInversion).toBe(true);
    expect(result.stagnationFactor).toBe(10.0); // 5 / 0.5 (clamped)
    expect(result.concentrationMultiplier).toBeGreaterThan(3.0);
  });

  // 16. CADR room clearance across volumes
  it('calculates CADR room clearance time across small, medium, and large room volumes', () => {
    // Small bedroom: 3 x 3 x 2.5 = 22.5 m3, CADR 250 m3/h, 90% clearance
    const small = computeClearanceTime({ lengthM: 3, widthM: 3, heightM: 2.5, cadrM3h: 250, targetEfficiency: 0.9 });
    expect(small.volumeM3).toBe(22.5);
    expect(small.clearanceTimeMin).toBeLessThan(15);
    expect(small.achRate).toBeGreaterThan(10);

    // Large hall: 8 x 6 x 3.5 = 168 m3, CADR 350 m3/h, 90% clearance
    const large = computeClearanceTime({ lengthM: 8, widthM: 6, heightM: 3.5, cadrM3h: 350, targetEfficiency: 0.9 });
    expect(large.volumeM3).toBe(168);
    expect(large.clearanceTimeMin).toBeGreaterThan(50);
  });

  // 17. ACH rates and target thresholds
  it('calculates ACH rates and warns if CADR yields below target 4 ACH', () => {
    // 60 m3 volume with 120 CADR -> 2 ACH (under-purified)
    const under = computeClearanceTime({ lengthM: 5, widthM: 4, heightM: 3, cadrM3h: 120, targetEfficiency: 0.9 });
    expect(under.achRate).toBe(2.0);

    // 60 m3 volume with 300 CADR -> 5 ACH (meeting >= 4 ACH guideline)
    const compliant = computeClearanceTime({ lengthM: 5, widthM: 4, heightM: 3, cadrM3h: 300, targetEfficiency: 0.9 });
    expect(compliant.achRate).toBe(5.0);
  });

  // 18. Extreme efficiency and zero/invalid inputs
  it('handles extreme target efficiency (99.9%) and clamps invalid/zero inputs gracefully', () => {
    const extreme = computeClearanceTime({ lengthM: 4, widthM: 4, heightM: 3, cadrM3h: 400, targetEfficiency: 0.999 });
    expect(extreme.clearanceTimeMin).toBeGreaterThan(45);

    // Zero volume or zero CADR guard
    const zeroGuard = computeClearanceTime({ lengthM: 0, widthM: 0, heightM: 0, cadrM3h: 0, targetEfficiency: 0.0 });
    expect(zeroGuard.volumeM3).toBe(1);
    expect(zeroGuard.clearanceTimeMin).toBeGreaterThanOrEqual(1);
    expect(zeroGuard.achRate).toBe(10); // 10 / 1 safe clamp
  });

  // 19. Solar convection window
  it('recommends diurnal window ventilation identifying safe solar convection window (13:00-16:00)', () => {
    const windows = recommendVentilationWindows(100, 2.0);
    expect(windows).toHaveLength(24);

    for (let h = 13; h <= 16; h++) {
      expect(['open', 'partial']).toContain(windows[h].recommendation);
      expect(windows[h].outdoorAQI).toBeLessThan(100); // 100 * 0.65 = 65
    }
  });

  // 20. Nocturnal and morning rush closures
  it('recommends closed ventilation during morning rush hour and nocturnal inversion', () => {
    const windows = recommendVentilationWindows(150, 3.0);
    expect(windows[8].recommendation).toBe('closed'); // Morning rush
    expect(windows[2].recommendation).toBe('closed'); // Nocturnal inversion
  });

  // 21. Baseline telemetry validation for all 5 corridors
  it('verifies baseline telemetry invariants for all 5 Indian urban corridors', () => {
    expect(CORRIDORS).toHaveLength(5);
    const expectedIds = ['kolkata-sec5', 'delhi-anand-vihar', 'mumbai-bkc', 'bengaluru-whitefield', 'kanpur-industrial'];

    for (const id of expectedIds) {
      const c = getCorridorById(id);
      expect(c.id).toBe(id);
      expect(c.pollutants.pm25).toBeGreaterThan(0);
      expect(c.pollutants.pm10).toBeGreaterThan(c.pollutants.pm25);
      expect(c.windSpeed).toBeGreaterThan(0);
      expect(c.temperature).toBeGreaterThan(0);
      expect(c.upperTemperature).toBeGreaterThan(0);
    }
  });

  // 22. Simulator deltas (+55 Smog Spike and -60 Monsoon Cleansing)
  it('applies simulator deltas (+55 Smog Spike and -60 Monsoon Cleansing) with clamping', () => {
    const base = { pm25: 85, pm10: 140, no2: 48, o3: 35, co: 1.2 };
    const baseAQI = computeOverallAQI(base).overall;

    const spiked = applySimulatorDelta(base, 55);
    const spikedAQI = computeOverallAQI(spiked).overall;
    expect(spikedAQI).toBeGreaterThan(baseAQI);
    expect(spiked.pm25).toBeGreaterThan(base.pm25);

    const cleansed = applySimulatorDelta(base, -60);
    const cleansedAQI = computeOverallAQI(cleansed).overall;
    expect(cleansedAQI).toBeLessThan(baseAQI);
    expect(cleansed.pm25).toBeLessThan(base.pm25);

    // Delta clamp bounds (minimum 10 AQI, max 500 AQI)
    const severeSpike = applySimulatorDelta(base, 600);
    expect(computeOverallAQI(severeSpike).overall).toBeLessThanOrEqual(500);

    const severeDrop = applySimulatorDelta(base, -500);
    expect(computeOverallAQI(severeDrop).overall).toBeGreaterThanOrEqual(10);
  });
});
