import { PollutantReadings, AQIResult, Corridor, InversionState } from './types';

interface Breakpoint {
  bLo: number; bHi: number; iLo: number; iHi: number;
}

const PM25_BP: Breakpoint[] = [
  { bLo: 0, bHi: 12.0, iLo: 0, iHi: 50 },
  { bLo: 12.1, bHi: 35.4, iLo: 51, iHi: 100 },
  { bLo: 35.5, bHi: 55.4, iLo: 101, iHi: 150 },
  { bLo: 55.5, bHi: 150.4, iLo: 151, iHi: 200 },
  { bLo: 150.5, bHi: 250.4, iLo: 201, iHi: 300 },
  { bLo: 250.5, bHi: 500.4, iLo: 301, iHi: 500 },
];

const PM10_BP: Breakpoint[] = [
  { bLo: 0, bHi: 54, iLo: 0, iHi: 50 },
  { bLo: 55, bHi: 154, iLo: 51, iHi: 100 },
  { bLo: 155, bHi: 254, iLo: 101, iHi: 150 },
  { bLo: 255, bHi: 354, iLo: 151, iHi: 200 },
  { bLo: 355, bHi: 424, iLo: 201, iHi: 300 },
  { bLo: 425, bHi: 604, iLo: 301, iHi: 500 },
];

const NO2_BP: Breakpoint[] = [
  { bLo: 0, bHi: 53, iLo: 0, iHi: 50 },
  { bLo: 54, bHi: 100, iLo: 51, iHi: 100 },
  { bLo: 101, bHi: 360, iLo: 101, iHi: 150 },
  { bLo: 361, bHi: 649, iLo: 151, iHi: 200 },
  { bLo: 650, bHi: 1249, iLo: 201, iHi: 300 },
];

const O3_BP: Breakpoint[] = [
  { bLo: 0, bHi: 54, iLo: 0, iHi: 50 },
  { bLo: 55, bHi: 70, iLo: 51, iHi: 100 },
  { bLo: 71, bHi: 85, iLo: 101, iHi: 150 },
  { bLo: 86, bHi: 105, iLo: 151, iHi: 200 },
  { bLo: 106, bHi: 200, iLo: 201, iHi: 300 },
];

const CO_BP: Breakpoint[] = [
  { bLo: 0, bHi: 4.4, iLo: 0, iHi: 50 },
  { bLo: 4.5, bHi: 9.4, iLo: 51, iHi: 100 },
  { bLo: 9.5, bHi: 12.4, iLo: 101, iHi: 150 },
  { bLo: 12.5, bHi: 15.4, iLo: 151, iHi: 200 },
  { bLo: 15.5, bHi: 30.4, iLo: 201, iHi: 300 },
];

function interpolate(c: number, table: Breakpoint[]): number {
  const cap = table[table.length - 1];
  if (c >= cap.bHi) return cap.iHi;
  for (const bp of table) {
    if (c >= bp.bLo && c <= bp.bHi) {
      const idx = ((bp.iHi - bp.iLo) / (bp.bHi - bp.bLo)) * (c - bp.bLo) + bp.iLo;
      return Math.round(idx);
    }
  }
  return 0;
}

export function computeAQISubIndex(pollutant: string, c: number): number {
  if (pollutant === 'pm25') return interpolate(c, PM25_BP);
  if (pollutant === 'pm10') return interpolate(c, PM10_BP);
  if (pollutant === 'no2') return interpolate(c, NO2_BP);
  if (pollutant === 'o3') return interpolate(c, O3_BP);
  if (pollutant === 'co') return interpolate(c, CO_BP);
  return 0;
}

export function computeOverallAQI(readings: PollutantReadings): AQIResult {
  const subIndices: Record<string, number> = {
    pm25: computeAQISubIndex('pm25', readings.pm25),
    pm10: computeAQISubIndex('pm10', readings.pm10),
    no2: computeAQISubIndex('no2', readings.no2),
    o3: computeAQISubIndex('o3', readings.o3),
    co: computeAQISubIndex('co', readings.co),
  };
  let dominant = 'pm25';
  let overall = 0;
  for (const [p, val] of Object.entries(subIndices)) {
    if (val > overall) {
      overall = val;
      dominant = p;
    }
  }
  let category = 'Good';
  if (overall > 300) category = 'Hazardous';
  else if (overall > 200) category = 'Very Unhealthy';
  else if (overall > 150) category = 'Unhealthy';
  else if (overall > 100) category = 'Unhealthy for Sensitive Groups';
  else if (overall > 50) category = 'Moderate';

  return { overall, category, dominantPollutant: dominant, subIndices };
}

export function modelInversion(corridor: Corridor): InversionState {
  const lapseRate = Number((corridor.upperTemperature - corridor.temperature).toFixed(1));
  const isInversion = lapseRate > 0;
  const safeWind = Math.max(0.5, corridor.windSpeed);
  const stagnationFactor = Number(Math.max(1, 5 / safeWind).toFixed(2));
  const mult = isInversion
    ? Number(((1 + lapseRate * 0.12) * (0.8 + stagnationFactor * 0.2)).toFixed(2))
    : 1.0;
  return { lapseRate, isInversion, stagnationFactor, concentrationMultiplier: mult };
}

export function applySimulatorDelta(
  readings: PollutantReadings,
  deltaAQI: number
): PollutantReadings {
  const current = computeOverallAQI(readings).overall;
  const targetAQI = Math.max(10, Math.min(500, current + deltaAQI));
  const ratio = current > 0 ? targetAQI / current : 1.0;
  return {
    pm25: Math.max(1, Number((readings.pm25 * ratio).toFixed(1))),
    pm10: Math.max(2, Number((readings.pm10 * ratio).toFixed(1))),
    no2: Math.max(1, Number((readings.no2 * ratio).toFixed(1))),
    o3: Math.max(1, Number((readings.o3 * ratio).toFixed(1))),
    co: Math.max(0.1, Number((readings.co * ratio).toFixed(2))),
  };
}
