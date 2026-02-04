
export enum Language {
  SL = 'sl',
  DE = 'de',
  EN = 'en'
}

export enum GameMode {
  WAZA_SETS = 'WAZA_SETS',
  MATCHING = 'MATCHING',
  PRACTICE = 'PRACTICE',
  CLASSIFY = 'CLASSIFY'
}

export enum Difficulty {
  EASY = 'EASY',
  NORMAL = 'NORMAL',
  HARD = 'HARD'
}

export enum Screen {
  PROFILE_SETUP = 'PROFILE_SETUP',
  MAIN_MENU = 'MAIN_MENU',
  GAME_WAZA_SETS = 'GAME_WAZA_SETS',
  GAME_MATCHING = 'GAME_MATCHING',
  PRACTICE_SELECTOR = 'PRACTICE_SELECTOR',
  GAME_PRACTICE = 'GAME_PRACTICE',
  GAME_CLASSIFY = 'GAME_CLASSIFY',
  LEADERBOARD = 'LEADERBOARD'
}

export interface Waza {
  id: string;
  set_ids: string[];
  order_in_set: Record<string, number>; // Maps set_id to its position in that set
  name_jp: string;
  name_sl: string;
  name_de: string;
  name_en: string;
}

export interface WazaSet {
  id: string;
  name_jp: string;
  name_sl: string;
  name_de: string;
  name_en: string;
  order: number;
}

export interface Profile {
  id: string;
  name: string;
  dojo: string;
  dojoCustomName?: string;
  totalXP: number;
  currentStreak: number;
  maxStreak: number;
  dailyStreak: number;
  lastActiveDate: string | null;
}
