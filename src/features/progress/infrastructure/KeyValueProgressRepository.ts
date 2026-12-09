import { byLevel, parseLevel, type Difficulty } from '@/features/exercises/domain/types';

import type { ProgressRepository } from '../application/ProgressRepository';
import {
  NO_STARS,
  STAR_VALUES,
  type GameProgress,
  type LevelStars,
  type ProgressSnapshot,
  type Stars,
} from '../domain/progress';

/** Minimal subset of AsyncStorage: keeps the repository independent from the concrete library. */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export const PROGRESS_STORAGE_KEY = 'educative-game/progress/v2';
/** Before visible levels: one adaptive level and one best score per game. */
export const LEGACY_PROGRESS_STORAGE_KEY = 'educative-game/progress/v1';

const parseStars = (value: unknown): Stars | undefined => STAR_VALUES.find((stars) => stars === value);

const isPlays = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0;

function parseObject(raw: string | null): object | null {
  if (raw === null || raw === '') return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  return typeof data === 'object' && data !== null && !Array.isArray(data) ? data : null;
}

function parseLevelStars(value: unknown): LevelStars | null {
  if (typeof value !== 'object' || value === null) return null;
  const entries = new Map<string, unknown>(Object.entries(value));
  const read = (level: Difficulty): Stars | undefined => parseStars(entries.get(String(level)));
  const levels = byLevel(read);
  const complete = Object.values(levels).every((stars) => stars !== undefined);
  return complete ? byLevel((level) => read(level) ?? 0) : null;
}

function parseGameProgress(key: string, value: unknown): GameProgress | null {
  if (typeof value !== 'object' || value === null) return null;
  if (!('gameId' in value && 'stars' in value && 'plays' in value)) return null;
  const { gameId, stars, plays } = value;
  const levels = parseLevelStars(stars);
  if (gameId !== key || levels === null || !isPlays(plays)) return null;
  if (!('fixedLevels' in value)) return { gameId, stars: levels, plays };
  const fixed = value.fixedLevels;
  if (typeof fixed !== 'object' || fixed === null || Array.isArray(fixed)) return { gameId, stars: levels, plays };
  const fixedLevels = Object.fromEntries(
    Object.entries(fixed).flatMap(([id, score]: [string, unknown]) => {
      const parsed = parseStars(score);
      return parsed === undefined ? [] : [[id, parsed]];
    }),
  );
  return { gameId, stars: levels, plays, fixedLevels };
}

/** v1 kept the next adaptive level: every level below it had been passed with 3 stars. */
function migrateLegacyProgress(key: string, value: unknown): GameProgress | null {
  if (typeof value !== 'object' || value === null) return null;
  if (!('gameId' in value && 'difficulty' in value && 'bestStars' in value && 'plays' in value)) return null;
  const { gameId, difficulty, bestStars, plays } = value;
  const reached = parseLevel(difficulty);
  const best = parseStars(bestStars);
  if (gameId !== key || reached === undefined || best === undefined || !isPlays(plays)) return null;
  const stars = byLevel((level): Stars => {
    if (level < reached) return 3;
    return level === reached && reached === 1 ? best : NO_STARS[level];
  });
  return { gameId, stars, plays };
}

/** Drops corrupted entries instead of crashing: a broken save must never block a child from playing. */
function parseEntries(
  raw: string | null,
  parse: (key: string, value: unknown) => GameProgress | null,
): ProgressSnapshot {
  const data = parseObject(raw);
  if (data === null) return {};
  return Object.fromEntries(
    Object.entries(data).flatMap(([key, value]: [string, unknown]) => {
      const progress = parse(key, value);
      return progress === null ? [] : [[key, progress]];
    }),
  );
}

export const parseSnapshot = (raw: string | null): ProgressSnapshot => parseEntries(raw, parseGameProgress);
export const migrateLegacySnapshot = (raw: string | null): ProgressSnapshot => parseEntries(raw, migrateLegacyProgress);

export class KeyValueProgressRepository implements ProgressRepository {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key: string = PROGRESS_STORAGE_KEY,
    private readonly legacyKey: string = LEGACY_PROGRESS_STORAGE_KEY,
  ) {}

  async load(): Promise<ProgressSnapshot> {
    const raw = await this.storage.getItem(this.key);
    if (raw !== null) return parseSnapshot(raw);
    return migrateLegacySnapshot(await this.storage.getItem(this.legacyKey));
  }

  async save(snapshot: ProgressSnapshot): Promise<void> {
    await this.storage.setItem(this.key, JSON.stringify(snapshot));
  }
}
