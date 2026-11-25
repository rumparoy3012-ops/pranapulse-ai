import { TransitMode, TransitRoute, RouteSegment, Corridor } from './types';

export interface ModeProfile {
  label: string;
  breathingRate: number; // L/min
  exposureFactor: number; // 0 (fully filtered) to 1.0 (open air)
  speedKmh: number;
}

export const TRANSIT_MODES: Record<TransitMode, ModeProfile> = {
  metro: { label: 'Metro (HVAC Filtered)', breathingRate: 8, exposureFactor: 0.15, speedKmh: 42 },
  eBus: { label: 'Electric AC Bus', breathingRate: 10, exposureFactor: 0.30, speedKmh: 22 },
  cngAuto: { label: 'CNG Auto Rickshaw', breathingRate: 12, exposureFactor: 0.70, speedKmh: 18 },
  cycling: { label: 'Bicycle (High Exertion)', breathingRate: 25, exposureFactor: 1.00, speedKmh: 12 },
  walking: { label: 'Walking (Pedestrian)', breathingRate: 15, exposureFactor: 1.00, speedKmh: 4.5 },
};

export function computeSegmentDose(
  ambientPM25: number,
  breathingRate: number,
  exposureFactor: number,
  durationMin: number
): number {
  // Dose (ug) = PM2.5 (ug/m3) * BR (m3/min) * exposureFactor * duration (min)
  // BR in L/min converted to m3/min by dividing by 1000
  const dose = ambientPM25 * (breathingRate / 1000) * exposureFactor * durationMin;
  return Number(dose.toFixed(2));
}

export function dijkstraLowestExposure(
  origin: Corridor,
  destination: Corridor,
  distanceKm: number = 10
): TransitRoute[] {
  const avgPM25 = (origin.pollutants.pm25 + destination.pollutants.pm25) / 2;
  const modes = Object.keys(TRANSIT_MODES) as TransitMode[];

  const routes: TransitRoute[] = modes.map((mode) => {
    const profile = TRANSIT_MODES[mode];
    const travelTimeMin = Math.round((distanceKm / profile.speedKmh) * 60);

    // Break route into 3 waypoints for realistic segment modeling
    const seg1Dist = Number((distanceKm * 0.3).toFixed(1));
    const seg2Dist = Number((distanceKm * 0.4).toFixed(1));
    const seg3Dist = Number((distanceKm * 0.3).toFixed(1));

    const seg1Time = Math.round(travelTimeMin * 0.3);
    const seg2Time = Math.round(travelTimeMin * 0.4);
    const seg3Time = Math.max(1, travelTimeMin - seg1Time - seg2Time);

    const s1PM25 = origin.pollutants.pm25;
    const s2PM25 = avgPM25;
    const s3PM25 = destination.pollutants.pm25;

    const segments: RouteSegment[] = [
      {
        from: origin.name,
        to: 'Transit Corridor Midpoint A',
        distanceKm: seg1Dist,
        durationMin: seg1Time,
        ambientPM25: s1PM25,
        dose: computeSegmentDose(s1PM25, profile.breathingRate, profile.exposureFactor, seg1Time),
      },
      {
        from: 'Transit Corridor Midpoint A',
        to: 'Transit Corridor Midpoint B',
        distanceKm: seg2Dist,
        durationMin: seg2Time,
        ambientPM25: s2PM25,
        dose: computeSegmentDose(s2PM25, profile.breathingRate, profile.exposureFactor, seg2Time),
      },
      {
        from: 'Transit Corridor Midpoint B',
        to: destination.name,
        distanceKm: seg3Dist,
        durationMin: seg3Time,
        ambientPM25: s3PM25,
        dose: computeSegmentDose(s3PM25, profile.breathingRate, profile.exposureFactor, seg3Time),
      },
    ];

    const totalDose = Number(segments.reduce((acc, s) => acc + s.dose, 0).toFixed(2));

    return {
      mode,
      label: profile.label,
      travelTimeMin,
      breathingRate: profile.breathingRate,
      exposureFactor: profile.exposureFactor,
      totalDose,
      segments,
    };
  });

  return routes.sort((a, b) => a.totalDose - b.totalDose);
}
