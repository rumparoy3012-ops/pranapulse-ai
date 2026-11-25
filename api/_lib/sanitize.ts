import { GeminiRequest, PersonaId } from '../../src/lib/types';

const VALID_PERSONAS: Set<PersonaId> = new Set([
  'asthmaticChild',
  'seniorCitizen',
  'expectantMother',
  'dailyCommuter',
]);

export function sanitizeInput(raw: string): string {
  if (typeof raw !== 'string') return '';
  // Strip control chars 0x00-0x1F except newline (0x0A) and tab (0x09)
  // Also strip delete (0x7F) and surrogate characters
  // eslint-disable-next-line no-control-regex
  const stripped = raw.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return stripped.trim().slice(0, 4000);
}

export function validatePayloadSize(body: unknown, maxBytes: number = 15360): boolean {
  if (!body) return false;
  try {
    const serialized = typeof body === 'string' ? body : JSON.stringify(body);
    const byteLength = new TextEncoder().encode(serialized).length;
    return byteLength <= maxBytes;
  } catch {
    return false;
  }
}

export function isValidGeminiRequest(body: unknown): body is GeminiRequest {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;

  const hasValidPrompt = typeof b.prompt === 'string' && b.prompt.trim().length > 0;
  const hasValidPersona = typeof b.persona === 'string' && VALID_PERSONAS.has(b.persona as PersonaId);
  const hasValidCorridor = typeof b.corridor === 'string' && b.corridor.trim().length > 0;
  const hasValidAQI = typeof b.currentAQI === 'number' && !Number.isNaN(b.currentAQI) && b.currentAQI >= 0;

  return hasValidPrompt && hasValidPersona && hasValidCorridor && hasValidAQI;
}
