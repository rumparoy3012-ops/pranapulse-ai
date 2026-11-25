import { describe, it, expect } from 'vitest';
import {
  computeAQISubIndex,
  computeOverallAQI,
  modelInversion,
  applySimulatorDelta,
} from '../src/lib/smogPhysics';
import { computeClearanceTime, recommendVentilationWindows } from '../src/lib/cadrCalculator';
import { CORRIDORS } from '../src/lib/corridorData';

describe('Tier 1: Smog Physics & Atmospheric Math', () => {
  it('correctly interpolates US EPA AQI sub-index for PM2.5 breakpoints', () => {
    // 0 - 12.0 ug/m3 -> 0 - 50 AQI
    expect(computeAQISubIndex('pm25', 0)).toBe(0);
    expect(computeAQISubIndex('pm25', 12.0)).toBe(50);
    // 12.1 - 35.4 ug/m3 -> 51 - 100 AQI
    const moderate = computeAQISubIndex('pm25', 25.0);
    expect(moderate).toBeGreaterThanOrEqual(51);
    expect(moderate).toBeLessThanOrEqual(100);
    // 150.5 - 250.4 ug/m3 -> 201 - 300 AQI (Very Unhealthy)
    const severe = computeAQISubIndex('pm25', 220);
    expect(severe).toBeGreaterThanOrEqual(201);
    expect(severe).toBeLessThanOrEqual(300);
  });

  it('computes overall AQI, dominant pollutant, and EPA categories correctly', () => {
    const cleanAir = computeOverallAQI({ pm25: 8, pm10: 20, no2: 15, o3: 20, co: 0.5 });
    expect(cleanAir.category).toBe('Good');
    expect(cleanAir.overall).toBeLessThanOrEqual(50);

    const delhiAir = computeOverallAQI({ pm25: 220, pm10: 380, no2: 72, o3: 22, co: 2.8 });
    expect(delhiAir.overall).toBeGreaterThanOrEqual(200);
    expect(['Very Unhealthy', 'Hazardous']).toContain(delhiAir.category);
    expect(delhiAir.dominantPollutant).toBe('pm25');
  });

  it('models thermal inversion lapse rates and stagnation multiplier', () => {
    // Delhi Anand Vihar has upper 25C and ground 22C -> +3C inversion
    const delhi = CORRIDORS.find((c) => c.id === 'delhi-anand-vihar')!;
    const inversion = modelInversion(delhi);

    expect(inversion.lapseRate).toBe(3.0);
    expect(inversion.isInversion).toBe(true);
    expect(inversion.stagnationFactor).toBeGreaterThan(1.0);
    expect(inversion.concentrationMultiplier).toBeGreaterThan(1.0);

    // Bengaluru Whitefield has upper 21C and ground 24C -> -3C normal lapse
    const blr = CORRIDORS.find((c) => c.id === 'bengaluru-whitefield')!;
    const normal = modelInversion(blr);
    expect(normal.isInversion).toBe(false);
    expect(normal.concentrationMultiplier).toBe(1.0);
  });

  it('applies simulator deltas (+55 Smog Spike and -60 Monsoon Cleansing)', () => {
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
  });

  it('calculates CADR room clearance time using t = -ln(1 - eta) * V / CADR * 60', () => {
    const config = {
      lengthM: 5,
      widthM: 4,
      heightM: 3, // V = 60 m3
      cadrM3h: 300,
      targetEfficiency: 0.90, // 90% particle clearance
    };
    const result = computeClearanceTime(config);
    expect(result.volumeM3).toBe(60);
    expect(result.achRate).toBe(5); // 300 / 60 = 5 ACH
    // -ln(1 - 0.90) = 2.302585 -> 2.302585 * 60 / 300 = 0.4605 hrs -> ~28 mins
    expect(result.clearanceTimeMin).toBeGreaterThanOrEqual(25);
    expect(result.clearanceTimeMin).toBeLessThanOrEqual(30);
  });

  it('recommends window ventilation schedule identifying solar convection window', () => {
    const windows = recommendVentilationWindows(120, 2.5);
    expect(windows).toHaveLength(24);

    // Peak solar convection window (13:00 - 16:00) should be open or partial
    const solarWindow14 = windows[14];
    expect(['open', 'partial']).toContain(solarWindow14.recommendation);

    // Nocturnal / morning rush window should be closed during inversion
    const morningRush8 = windows[8];
    expect(morningRush8.recommendation).toBe('closed');
  });
});
