import { GeminiResponse, PersonaId } from '../../src/lib/types';
import { getPersonaById, generateFallbackSchedule } from '../../src/lib/personas';

export function generateDeterministicFallback(
  personaId: PersonaId,
  corridor: string,
  currentAQI: number
): GeminiResponse {
  const persona = getPersonaById(personaId);
  const schedule = generateFallbackSchedule(persona, currentAQI);

  const summary =
    `[Deterministic Heuristic Fallback] Generated safe schedule for ${persona.label} in ${corridor} ` +
    `(Baseline AQI: ${currentAQI}). Atmospheric boundary-layer thermal inversion peaks in early morning ` +
    `and post-sunset. Safe solar thermal convection window identified between 1:00 PM and 4:00 PM. ` +
    `Follow indoor CADR filtration during high particulate surges.`;

  return {
    schedule,
    summary,
    isFallback: true,
  };
}
