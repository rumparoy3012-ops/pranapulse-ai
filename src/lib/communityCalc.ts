import { Pledge, CommunityImpact } from './types';

export const DEFAULT_PLEDGES: Pledge[] = [
  {
    id: 'carpool',
    label: '4-in-1 EV/CNG Carpool Club',
    description: 'Shared daily rides to tech park replacing 3 private ICE vehicles per trip.',
    pm25AvertedPerDay: 0.85, // ug/m3 local reduction
    co2AvertedPerDay: 4.8, // kg CO2/day
    active: true,
  },
  {
    id: 'wetSweeping',
    label: 'Neighborhood Wet-Sweeping & Dust Suppression',
    description: 'Sprinkle mist before morning lane sweeping to suppress resuspension of PM10/PM2.5 silt.',
    pm25AvertedPerDay: 14.5,
    co2AvertedPerDay: 0.0,
    active: true,
  },
  {
    id: 'generatorCurb',
    label: 'Curfew on Diesel Generator (DG) Sets',
    description: 'Switch common-area residential backup to rooftop solar + lithium storage banks.',
    pm25AvertedPerDay: 18.2,
    co2AvertedPerDay: 12.4,
    active: false,
  },
  {
    id: 'publicTransit',
    label: 'Switch 2 Commutes / Week to Metro',
    description: 'Divert personal vehicular mileage to mass transit corridors.',
    pm25AvertedPerDay: 1.2,
    co2AvertedPerDay: 3.5,
    active: true,
  },
  {
    id: 'antiBiomass',
    label: 'Zero Open Biomass / Waste Burning Vigil',
    description: 'Community watch reporting and composting garden leaves instead of open burning.',
    pm25AvertedPerDay: 26.0,
    co2AvertedPerDay: 8.6,
    active: true,
  },
];

export function computeImpact(pledges: Pledge[], participantCount: number): CommunityImpact {
  const count = Math.max(1, participantCount);
  let totalPM25 = 0;
  let totalCO2 = 0;
  let activeCount = 0;

  for (const pledge of pledges) {
    if (pledge.active) {
      activeCount++;
      totalPM25 += pledge.pm25AvertedPerDay * count;
      totalCO2 += pledge.co2AvertedPerDay * count;
    }
  }

  return {
    totalPM25Averted: Number(totalPM25.toFixed(1)),
    totalCO2Averted: Number(totalCO2.toFixed(1)),
    activePledgeCount: activeCount,
    participantCount: count,
  };
}
