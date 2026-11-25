import { useState, useEffect, useCallback } from 'react';
import { PersonaId, HourlySlot, GeminiResponse } from '../lib/types';
import { PERSONAS, getPersonaById } from '../lib/personas';
import { generateDeterministicFallback } from '../../api/_lib/fallback';

export function useRoutineOptimizer(currentAQI: number, corridorName: string) {
  const [selectedPersonaId, setSelectedPersonaId] = useState<PersonaId>('asthmaticChild');
  const [schedule, setSchedule] = useState<HourlySlot[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isFallback, setIsFallback] = useState<boolean>(true);

  const activePersona = getPersonaById(selectedPersonaId);

  const fetchSchedule = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Optimize daily routine for ${activePersona.label} in ${corridorName}`,
          persona: selectedPersonaId,
          corridor: corridorName,
          currentAQI,
        }),
      });

      if (!res.ok) throw new Error('API non-200');
      const data = (await res.json()) as GeminiResponse;
      setSchedule(data.schedule);
      setSummary(data.summary);
      setIsFallback(Boolean(data.isFallback));
    } catch {
      // Deterministic offline fallback
      const fallback = generateDeterministicFallback(selectedPersonaId, corridorName, currentAQI);
      setSchedule(fallback.schedule);
      setSummary(fallback.summary);
      setIsFallback(true);
    } finally {
      setLoading(false);
    }
  }, [selectedPersonaId, corridorName, currentAQI, activePersona.label]);

  useEffect(() => {
    void fetchSchedule();
  }, [fetchSchedule]);

  return {
    personas: PERSONAS,
    selectedPersonaId,
    setSelectedPersonaId,
    activePersona,
    schedule,
    summary,
    loading,
    isFallback,
    refreshSchedule: fetchSchedule,
  };
}
