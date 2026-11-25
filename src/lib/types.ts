export interface PollutantReadings {
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  co: number;
}

export interface AQIResult {
  overall: number;
  category: string;
  dominantPollutant: string;
  subIndices: Record<string, number>;
}

export interface Corridor {
  id: string;
  name: string;
  city: string;
  pollutants: PollutantReadings;
  temperature: number;
  windSpeed: number;
  upperTemperature: number;
}

export interface InversionState {
  lapseRate: number;
  isInversion: boolean;
  stagnationFactor: number;
  concentrationMultiplier: number;
}

export type TransitMode = 'metro' | 'eBus' | 'cngAuto' | 'cycling' | 'walking';

export interface RouteSegment {
  from: string;
  to: string;
  distanceKm: number;
  durationMin: number;
  ambientPM25: number;
  dose: number;
}

export interface TransitRoute {
  mode: TransitMode;
  label: string;
  travelTimeMin: number;
  breathingRate: number;
  exposureFactor: number;
  totalDose: number;
  segments: RouteSegment[];
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number;
  mode: TransitMode;
  durationMin: number;
  distanceKm: number;
}

export type PersonaId =
  | 'asthmaticChild'
  | 'seniorCitizen'
  | 'expectantMother'
  | 'dailyCommuter';

export interface Persona {
  id: PersonaId;
  label: string;
  maxSafeAQI: number;
  breathingRateMultiplier: number;
  constraints: string[];
  icon: string;
}

export interface HourlySlot {
  hour: number;
  safe: boolean;
  aqi: number;
  activity: string;
  warning?: string;
}

export interface RoomConfig {
  lengthM: number;
  widthM: number;
  heightM: number;
  cadrM3h: number;
  targetEfficiency: number;
}

export interface CADRResult {
  volumeM3: number;
  clearanceTimeMin: number;
  achRate: number;
}

export interface VentWindow {
  startHour: number;
  endHour: number;
  outdoorAQI: number;
  recommendation: 'open' | 'closed' | 'partial';
}

export interface Pledge {
  id: string;
  label: string;
  description: string;
  pm25AvertedPerDay: number;
  co2AvertedPerDay: number;
  active: boolean;
}

export interface CommunityImpact {
  totalPM25Averted: number;
  totalCO2Averted: number;
  activePledgeCount: number;
  participantCount: number;
}

export interface GeminiRequest {
  prompt: string;
  persona: PersonaId;
  corridor: string;
  currentAQI: number;
}

export interface GeminiResponse {
  schedule: HourlySlot[];
  summary: string;
  isFallback: boolean;
}

export type TabId = 'dashboard' | 'routine' | 'transit' | 'iaq' | 'community';
