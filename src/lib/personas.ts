import { Persona, PersonaId, HourlySlot } from './types';

export const PERSONAS: Persona[] = [
  {
    id: 'asthmaticChild',
    label: 'Asthmatic Child (High Vulnerability)',
    maxSafeAQI: 50,
    breathingRateMultiplier: 1.4,
    constraints: ['No outdoor exertion 6–10 AM', 'Carry rescue inhaler', 'Peak flow check at dusk'],
    icon: '🧒',
  },
  {
    id: 'seniorCitizen',
    label: 'Senior Citizen (Cardiopulmonary Risk)',
    maxSafeAQI: 100,
    breathingRateMultiplier: 0.9,
    constraints: ['Avoid morning ground fog', 'Prefer AC metro transit', 'Indoor walking before 9 AM'],
    icon: '👴',
  },
  {
    id: 'expectantMother',
    label: 'Expectant Mother (Placental Barrier Protection)',
    maxSafeAQI: 75,
    breathingRateMultiplier: 1.1,
    constraints: ['Strictly zero open-auto travel', 'Avoid arterial smog corridors', 'HEPA-purified indoor rest'],
    icon: '🤰',
  },
  {
    id: 'dailyCommuter',
    label: 'Daily Commuter (Active Transit)',
    maxSafeAQI: 150,
    breathingRateMultiplier: 1.0,
    constraints: ['N95 mask mandatory if AQI > 100', 'Avoid peak cycling 8–10 AM', 'Optimize transit route'],
    icon: '🧑‍💼',
  },
];

export function getPersonaById(id: PersonaId): Persona {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS[0];
}

export function generateFallbackSchedule(persona: Persona, baseAQI: number): HourlySlot[] {
  const slots: HourlySlot[] = [];

  for (let hour = 0; hour < 24; hour++) {
    let factor = 1.0;
    if (hour >= 6 && hour <= 9) factor = 1.35;
    else if (hour >= 13 && hour <= 16) factor = 0.65; // Solar convection window
    else if (hour >= 18 && hour <= 21) factor = 1.30;
    else if (hour >= 22 || hour <= 4) factor = 1.15;

    const estimatedAQI = Math.round(baseAQI * factor);
    const safe = estimatedAQI <= persona.maxSafeAQI;

    let activity = 'Rest / Sleep (Indoor HEPA active)';
    let warning: string | undefined;

    if (hour >= 6 && hour <= 9) {
      activity = safe ? 'Gentle morning walk' : 'Indoor yoga / avoid outdoor exercise';
      if (!safe) warning = `Morning rush spike (${estimatedAQI} AQI). Inhalation hazard for ${persona.label}.`;
    } else if (hour >= 10 && hour <= 12) {
      activity = 'Office / School work indoors';
    } else if (hour >= 13 && hour <= 16) {
      activity = 'Optimal Solar Convection Window — Safe for outdoor transit, grocery, and exercise';
    } else if (hour >= 17 && hour <= 20) {
      activity = safe ? 'Evening commute' : 'AC Metro transit only; seal windows against inversion';
      if (!safe) warning = `Boundary-layer compression underway (${estimatedAQI} AQI). Wear N95.`;
    } else if (hour >= 21) {
      activity = 'Indoor relaxation & CADR filtration';
    }

    slots.push({ hour, safe, aqi: estimatedAQI, activity, warning });
  }

  return slots;
}
