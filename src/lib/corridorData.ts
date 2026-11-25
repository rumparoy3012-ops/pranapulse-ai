import { Corridor } from './types';

export const CORRIDORS: Corridor[] = [
  {
    id: 'kolkata-sec5',
    name: 'Sector V, Salt Lake',
    city: 'Kolkata',
    pollutants: { pm25: 85, pm10: 140, no2: 48, o3: 35, co: 1.2 },
    temperature: 28,
    windSpeed: 4,
    upperTemperature: 26,
  },
  {
    id: 'delhi-anand-vihar',
    name: 'Anand Vihar ISBT',
    city: 'Delhi',
    pollutants: { pm25: 220, pm10: 380, no2: 72, o3: 22, co: 2.8 },
    temperature: 22,
    windSpeed: 2,
    upperTemperature: 25,
  },
  {
    id: 'mumbai-bkc',
    name: 'Bandra Kurla Complex',
    city: 'Mumbai',
    pollutants: { pm25: 65, pm10: 95, no2: 38, o3: 42, co: 0.9 },
    temperature: 30,
    windSpeed: 12,
    upperTemperature: 27,
  },
  {
    id: 'bengaluru-whitefield',
    name: 'Whitefield Tech Corridor',
    city: 'Bengaluru',
    pollutants: { pm25: 55, pm10: 80, no2: 32, o3: 48, co: 0.7 },
    temperature: 24,
    windSpeed: 8,
    upperTemperature: 21,
  },
  {
    id: 'kanpur-industrial',
    name: 'Fazalganj Industrial Area',
    city: 'Kanpur',
    pollutants: { pm25: 190, pm10: 320, no2: 65, o3: 18, co: 2.4 },
    temperature: 20,
    windSpeed: 3,
    upperTemperature: 23,
  },
];

export const CORRIDOR_NAMES: Record<string, string> = Object.fromEntries(
  CORRIDORS.map((c) => [c.id, `${c.name} (${c.city})`])
);

export function getCorridorById(id: string): Corridor {
  const found = CORRIDORS.find((c) => c.id === id);
  return found ?? CORRIDORS[0];
}
