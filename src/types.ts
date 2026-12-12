export type Category = 'Tree' | 'Vine' | 'Cactus' | 'Shrub' | 'Herbaceous';
export type Difficulty = 'Easy' | 'Moderate' | 'Challenging';
export type Climate = 'Tropical' | 'Subtropical' | 'Arid';
export type SunNeed = 'Full sun' | 'Full sun to partial shade' | 'Partial shade';
export type WaterNeed = 'Low' | 'Moderate' | 'High';

export interface GuideStep {
  title: string;
  body: string;
}

export interface Species {
  id: string;
  name: string;
  scientific: string;
  family: string;
  aka: string[];
  tagline: string;
  description: string;
  origin: string;
  region: string;
  climate: Climate;
  category: Category;
  difficulty: Difficulty;
  sun: SunNeed;
  sunHours: string;
  water: WaterNeed;
  waterEveryDays: number;
  fertilizeEveryDays: number;
  watering: string;
  soil: string;
  ph: string;
  tempMinC: number;
  tempMaxC: number;
  humidity: string;
  zones: string;
  height: string;
  timeToFruit: string;
  daysToHarvest: number;
  harvestSeason: string;
  flavor: string;
  container: boolean;
  selfFertile: boolean;
  propagation: string[];
  guide: GuideStep[];
  tips: string[];
  pests: string[];
  wiki: string;
  palette: [string, string];
}

export const STAGES = ['Seed', 'Germination', 'Seedling', 'Juvenile', 'Flowering', 'Fruiting', 'Harvest'] as const;
export type Stage = (typeof STAGES)[number];

export type Health = 'Thriving' | 'Good' | 'Needs attention';

export interface GardenPlant {
  id: string;
  speciesId: string;
  nickname: string;
  location: string;
  plantedAt: string; // ISO date (yyyy-mm-dd)
  stage: number; // index into STAGES
  stageDates: Record<number, string>;
  waterEvery: number;
  fertilizeEvery: number;
  lastWatered: string | null;
  lastFertilized: string | null;
  health: Health;
  notes: string;
  photo?: string;
  createdAt: string;
}

export type CareType = 'water' | 'fertilize' | 'prune' | 'repot' | 'treat' | 'pollinate' | 'other';

export interface CareLog {
  id: string;
  plantId: string;
  type: CareType;
  date: string;
  note?: string;
}

export interface Task {
  id: string;
  title: string;
  date: string;
  type: CareType;
  plantId?: string;
  done: boolean;
  doneAt?: string;
  notes?: string;
}

export type HarvestUnit = 'fruits' | 'kg' | 'g' | 'lb';

export interface Harvest {
  id: string;
  plantId?: string;
  speciesId: string;
  date: string;
  quantity: number;
  unit: HarvestUnit;
  rating: number; // 1..5
  notes?: string;
}

export type Mood = 'Joyful' | 'Calm' | 'Curious' | 'Proud' | 'Worried';
export type Weather = 'Sunny' | 'Cloudy' | 'Rainy' | 'Humid' | 'Windy' | 'Cold';

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  mood: Mood;
  weather: Weather;
  tags: string[];
  plantId?: string;
}

export interface Settings {
  name: string;
  units: 'metric' | 'imperial';
  hemisphere: 'north' | 'south';
  notifications: boolean;
  seeded: boolean;
}

export interface AppState {
  version: 1;
  plants: GardenPlant[];
  logs: CareLog[];
  tasks: Task[];
  harvests: Harvest[];
  journal: JournalEntry[];
  favorites: string[];
  settings: Settings;
}

/** A care task derived from a plant's watering/fertilizing schedule or a custom task. */
export interface AgendaItem {
  key: string;
  kind: 'water' | 'fertilize' | 'custom';
  title: string;
  date: string;
  plantId?: string;
  taskId?: string;
  type: CareType;
  overdue: boolean;
  done: boolean;
}
