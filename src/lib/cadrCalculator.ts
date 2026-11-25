import { RoomConfig, CADRResult, VentWindow } from './types';

export function computeClearanceTime(config: RoomConfig): CADRResult {
  const volumeM3 = Number((config.lengthM * config.widthM * config.heightM).toFixed(1));
  const safeVolume = Math.max(1, volumeM3);
  const safeCADR = Math.max(10, config.cadrM3h);
  const eta = Math.min(0.999, Math.max(0.1, config.targetEfficiency));

  // t (hours) = -ln(1 - eta) * V / CADR
  // t (minutes) = t (hours) * 60
  const timeHours = (-Math.log(1 - eta) * safeVolume) / safeCADR;
  const clearanceTimeMin = Math.max(1, Math.round(timeHours * 60));
  const achRate = Number((safeCADR / safeVolume).toFixed(2));

  return { volumeM3: safeVolume, clearanceTimeMin, achRate };
}

export function recommendVentilationWindows(
  baseAQI: number,
  inversionLapseRate: number
): VentWindow[] {
  // Model 24-hour diurnal curve in Indian cities:
  // Peaks: morning rush (8-10 AM) + night inversion (8 PM - 5 AM)
  // Cleanest: Solar thermal convection window (1:00 PM - 4:00 PM)
  const windows: VentWindow[] = [];

  for (let hour = 0; hour < 24; hour++) {
    let factor = 1.0;
    if (hour >= 1 && hour <= 6) {
      factor = 1.25 + Math.max(0, inversionLapseRate * 0.05); // heavy nocturnal inversion
    } else if (hour >= 7 && hour <= 10) {
      factor = 1.35; // morning traffic peak
    } else if (hour >= 13 && hour <= 16) {
      factor = 0.65; // solar convection window — vertical atmospheric mixing
    } else if (hour >= 19 && hour <= 23) {
      factor = 1.30; // evening commute + boundary-layer compression
    }

    const hourlyAQI = Math.round(baseAQI * factor);
    let recommendation: 'open' | 'closed' | 'partial' = 'closed';

    if (hourlyAQI <= 60 || (hour >= 13 && hour <= 16 && hourlyAQI <= 120)) {
      recommendation = 'open';
    } else if (hourlyAQI <= 150) {
      recommendation = 'partial';
    } else {
      recommendation = 'closed';
    }

    windows.push({
      startHour: hour,
      endHour: (hour + 1) % 24,
      outdoorAQI: hourlyAQI,
      recommendation,
    });
  }

  return windows;
}
