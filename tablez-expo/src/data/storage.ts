import Storage from 'expo-sqlite/kv-store';
import { evaluateAlerts } from '../core/alertsEngine';
import { computeEnrichedPlayers } from '../core/ratingEngine';
import {
  SEED_ALERT_RULES,
  SEED_CLUBS,
  SEED_LEAGUES,
  SEED_PLAYERS,
  SEED_SEASON_STATS,
  SEED_SHORTLIST_ITEMS,
  SEED_SHORTLISTS,
} from '../core/seedData';
import {
  Alert,
  AlertRule,
  Club,
  EnrichedPlayer,
  League,
  Player,
  PlayerSeasonStats,
  Profile,
  Shortlist,
  ShortlistItem,
} from '../core/types';

/**
 * Isolated Offline Data Layer (Expo SQLite kv-store).
 *
 * All local persistence is contained in this module so a real backend API
 * can replace these async methods later without touching any screen code.
 */

const STORAGE_KEYS = {
  SEEDED: 'tablez_v1_seeded',
  PROFILE: 'tablez_v1_profile',
  LEAGUES: 'tablez_v1_leagues',
  CLUBS: 'tablez_v1_clubs',
  PLAYERS: 'tablez_v1_players',
  STATS: 'tablez_v1_season_stats',
  SHORTLISTS: 'tablez_v1_shortlists',
  SHORTLIST_ITEMS: 'tablez_v1_shortlist_items',
  ALERT_RULES: 'tablez_v1_alert_rules',
  ALERTS: 'tablez_v1_alerts',
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await Storage.getItemAsync(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  await Storage.setItemAsync(key, JSON.stringify(value));
}

export interface TablezStoreSnapshot {
  profile: Profile | null;
  leagues: League[];
  clubs: Club[];
  players: EnrichedPlayer[];
  shortlists: Shortlist[];
  shortlistItems: ShortlistItem[];
  alertRules: AlertRule[];
  alerts: Alert[];
}

export const tablezRepository = {
  async initializeAndLoad(): Promise<TablezStoreSnapshot> {
    const isSeeded = (await Storage.getItemAsync(STORAGE_KEYS.SEEDED)) === 'true';

    if (!isSeeded) {
      await Promise.all([
        writeJson(STORAGE_KEYS.LEAGUES, SEED_LEAGUES),
        writeJson(STORAGE_KEYS.CLUBS, SEED_CLUBS),
        writeJson(STORAGE_KEYS.PLAYERS, SEED_PLAYERS),
        writeJson(STORAGE_KEYS.STATS, SEED_SEASON_STATS),
        writeJson(STORAGE_KEYS.SHORTLISTS, SEED_SHORTLISTS),
        writeJson(STORAGE_KEYS.SHORTLIST_ITEMS, SEED_SHORTLIST_ITEMS),
        writeJson(STORAGE_KEYS.ALERT_RULES, SEED_ALERT_RULES),
        Storage.setItemAsync(STORAGE_KEYS.SEEDED, 'true'),
      ]);
    }

    const [
      profile,
      leagues,
      clubs,
      rawPlayers,
      seasonStats,
      shortlists,
      shortlistItems,
      alertRules,
      existingAlerts,
    ] = await Promise.all([
      readJson<Profile | null>(STORAGE_KEYS.PROFILE, null),
      readJson<League[]>(STORAGE_KEYS.LEAGUES, SEED_LEAGUES),
      readJson<Club[]>(STORAGE_KEYS.CLUBS, SEED_CLUBS),
      readJson<Player[]>(STORAGE_KEYS.PLAYERS, SEED_PLAYERS),
      readJson<PlayerSeasonStats[]>(STORAGE_KEYS.STATS, SEED_SEASON_STATS),
      readJson<Shortlist[]>(STORAGE_KEYS.SHORTLISTS, SEED_SHORTLISTS),
      readJson<ShortlistItem[]>(STORAGE_KEYS.SHORTLIST_ITEMS, SEED_SHORTLIST_ITEMS),
      readJson<AlertRule[]>(STORAGE_KEYS.ALERT_RULES, SEED_ALERT_RULES),
      readJson<Alert[]>(STORAGE_KEYS.ALERTS, []),
    ]);

    const players = computeEnrichedPlayers(leagues, clubs, rawPlayers, seasonStats);
    const alerts = evaluateAlerts(alertRules, players, existingAlerts);
    await writeJson(STORAGE_KEYS.ALERTS, alerts);

    return {
      profile,
      leagues,
      clubs,
      players,
      shortlists,
      shortlistItems,
      alertRules,
      alerts,
    };
  },

  async saveProfile(profile: Profile): Promise<Profile> {
    await writeJson(STORAGE_KEYS.PROFILE, profile);
    return profile;
  },

  async saveShortlists(shortlists: Shortlist[]): Promise<void> {
    await writeJson(STORAGE_KEYS.SHORTLISTS, shortlists);
  },

  async saveShortlistItems(items: ShortlistItem[]): Promise<void> {
    await writeJson(STORAGE_KEYS.SHORTLIST_ITEMS, items);
  },

  async saveAlertRules(
    rules: AlertRule[],
    players: EnrichedPlayer[],
    existingAlerts: Alert[]
  ): Promise<Alert[]> {
    await writeJson(STORAGE_KEYS.ALERT_RULES, rules);
    const updatedAlerts = evaluateAlerts(rules, players, existingAlerts);
    await writeJson(STORAGE_KEYS.ALERTS, updatedAlerts);
    return updatedAlerts;
  },

  async saveAlerts(alerts: Alert[]): Promise<void> {
    await writeJson(STORAGE_KEYS.ALERTS, alerts);
  },
};
