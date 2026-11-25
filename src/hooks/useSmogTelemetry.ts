import { useState, useMemo, useCallback } from 'react';
import { Corridor, AQIResult, InversionState } from '../lib/types';
import { CORRIDORS } from '../lib/corridorData';
import { computeOverallAQI, modelInversion, applySimulatorDelta } from '../lib/smogPhysics';

export interface CorridorTelemetry {
  corridor: Corridor;
  aqi: AQIResult;
  inversion: InversionState;
}

export function useSmogTelemetry() {
  const [corridors, setCorridors] = useState<Corridor[]>(CORRIDORS);
  const [selectedId, setSelectedId] = useState<string>(CORRIDORS[0].id);
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);

  const telemetryList = useMemo<CorridorTelemetry[]>(() => {
    return corridors.map((corridor) => ({
      corridor,
      aqi: computeOverallAQI(corridor.pollutants),
      inversion: modelInversion(corridor),
    }));
  }, [corridors]);

  const selectedTelemetry = useMemo<CorridorTelemetry>(() => {
    return telemetryList.find((t) => t.corridor.id === selectedId) ?? telemetryList[0];
  }, [telemetryList, selectedId]);

  const simulateWinterSmogSpike = useCallback(() => {
    setCorridors((prev) =>
      prev.map((c) => {
        const delta = c.id === selectedId ? 55 : 30;
        return {
          ...c,
          pollutants: applySimulatorDelta(c.pollutants, delta),
          upperTemperature: c.upperTemperature + 2.5,
          windSpeed: Math.max(0.8, Number((c.windSpeed * 0.6).toFixed(1))),
        };
      })
    );
    setActiveSimulation('Winter Smog Inversion Spike (+55 AQI, stagnation boundary layer trapped)');
  }, [selectedId]);

  const simulateMonsoonCleansing = useCallback(() => {
    setCorridors((prev) =>
      prev.map((c) => {
        const delta = c.id === selectedId ? -60 : -45;
        return {
          ...c,
          pollutants: applySimulatorDelta(c.pollutants, delta),
          upperTemperature: Math.max(15, c.upperTemperature - 3),
          windSpeed: Number((c.windSpeed + 5.5).toFixed(1)),
        };
      })
    );
    setActiveSimulation('Monsoon Breeze Cleansing (-60 AQI, maritime wet deposition active)');
  }, [selectedId]);

  const resetSimulation = useCallback(() => {
    setCorridors(CORRIDORS);
    setActiveSimulation(null);
  }, []);

  return {
    telemetryList,
    selectedTelemetry,
    selectedId,
    setSelectedId,
    activeSimulation,
    simulateWinterSmogSpike,
    simulateMonsoonCleansing,
    resetSimulation,
  };
}
