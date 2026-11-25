import { useState, useMemo } from 'react';
import { Corridor, TransitRoute, TransitMode } from '../lib/types';
import { CORRIDORS, getCorridorById } from '../lib/corridorData';
import { dijkstraLowestExposure } from '../lib/routeGraph';

export function useCleanCommute(currentCorridors: Corridor[] = CORRIDORS) {
  const [originId, setOriginId] = useState<string>(currentCorridors[1].id); // Delhi Anand Vihar default
  const [destId, setDestId] = useState<string>(currentCorridors[0].id); // Kolkata Sec 5 default
  const [distanceKm, setDistanceKm] = useState<number>(12);
  const [selectedMode, setSelectedMode] = useState<TransitMode>('metro');

  const origin = useMemo(() => {
    return currentCorridors.find((c) => c.id === originId) ?? getCorridorById(originId);
  }, [currentCorridors, originId]);

  const destination = useMemo(() => {
    return currentCorridors.find((c) => c.id === destId) ?? getCorridorById(destId);
  }, [currentCorridors, destId]);

  const routes = useMemo<TransitRoute[]>(() => {
    return dijkstraLowestExposure(origin, destination, distanceKm);
  }, [origin, destination, distanceKm]);

  const activeRoute = useMemo<TransitRoute>(() => {
    return routes.find((r) => r.mode === selectedMode) ?? routes[0];
  }, [routes, selectedMode]);

  const exposureSavings = useMemo(() => {
    const walkingRoute = routes.find((r) => r.mode === 'walking');
    const metroRoute = routes.find((r) => r.mode === 'metro');
    if (!walkingRoute || !metroRoute) return { savedDose: 0, percentReduction: 0 };
    const savedDose = Number((walkingRoute.totalDose - metroRoute.totalDose).toFixed(2));
    const percentReduction = Math.round((savedDose / walkingRoute.totalDose) * 100);
    return { savedDose, percentReduction };
  }, [routes]);

  return {
    originId,
    destId,
    setOriginId,
    setDestId,
    distanceKm,
    setDistanceKm,
    routes,
    selectedMode,
    setSelectedMode,
    activeRoute,
    exposureSavings,
    corridors: currentCorridors,
  };
}
