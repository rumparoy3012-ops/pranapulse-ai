import { useState, useMemo } from 'react';
import { RoomConfig, CADRResult, VentWindow } from '../lib/types';
import { computeClearanceTime, recommendVentilationWindows } from '../lib/cadrCalculator';

const INITIAL_ROOM_CONFIG: RoomConfig = {
  lengthM: 4.5,
  widthM: 3.8,
  heightM: 3.0,
  cadrM3h: 350,
  targetEfficiency: 0.90, // 90% particulate clearance target
};

export function useIAQCalculator(baseAQI: number = 180, lapseRate: number = 2.5) {
  const [config, setConfig] = useState<RoomConfig>(INITIAL_ROOM_CONFIG);

  const cadrResult = useMemo<CADRResult>(() => {
    return computeClearanceTime(config);
  }, [config]);

  const ventWindows = useMemo<VentWindow[]>(() => {
    return recommendVentilationWindows(baseAQI, lapseRate);
  }, [baseAQI, lapseRate]);

  const updateConfig = (partial: Partial<RoomConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  return {
    config,
    updateConfig,
    cadrResult,
    ventWindows,
  };
}
