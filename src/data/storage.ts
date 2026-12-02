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
 * Isolated Offline Data Layer (Web / localStorage implementation).
 *
 * Replace this module's methods with API calls or expo-sqlite queries
 * without modifying any UI components.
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

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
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
  /**
   * Seeds sample leagues, clubs, players, shortlists, and alert rules on first launch.
   * Evaluates active alert rules immediately on startup.
   */
  initializeAndLoad(): TablezStoreSnapshot {
    const isSeeded = window.localStorage.getItem(STORAGE_KEYS.SEEDED) === 'true';

    if (!isSeeded) {
      writeJson(STORAGE_KEYS.LEAGUES, SEED_LEAGUES);
      writeJson(STORAGE_KEYS.CLUBS, SEED_CLUBS);
      writeJson(STORAGE_KEYS.PLAYERS, SEED_PLAYERS);
      writeJson(STORAGE_KEYS.STATS, SEED_SEASON_STATS);
      writeJson(STORAGE_KEYS.SHORTLISTS, SEED_SHORTLISTS);
      writeJson(STORAGE_KEYS.SHORTLIST_ITEMS, SEED_SHORTLIST_ITEMS);
      writeJson(STORAGE_KEYS.ALERT_RULES, SEED_ALERT_RULES);
      window.localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
    }

    const profile = readJson<Profile | null>(STORAGE_KEYS.PROFILE, null);
    const leagues = readJson<League[]>(STORAGE_KEYS.LEAGUES, SEED_LEAGUES);
    const clubs = readJson<Club[]>(STORAGE_KEYS.CLUBS, SEED_CLUBS);
    const rawPlayers = readJson<Player[]>(STORAGE_KEYS.PLAYERS, SEED_PLAYERS);
    const seasonStats = readJson<PlayerSeasonStats[]>(STORAGE_KEYS.STATS, SEED_SEASON_STATS);
    const shortlists = readJson<Shortlist[]>(STORAGE_KEYS.SHORTLISTS, SEED_SHORTLISTS);
    const shortlistItems = readJson<ShortlistItem[]>(STORAGE_KEYS.SHORTLIST_ITEMS, SEED_SHORTLIST_ITEMS);
    const alertRules = readJson<AlertRule[]>(STORAGE_KEYS.ALERT_RULES, SEED_ALERT_RULES);
    const existingAlerts = readJson<Alert[]>(STORAGE_KEYS.ALERTS, []);

    const players = computeEnrichedPlayers(leagues, clubs, rawPlayers, seasonStats);
    const alerts = evaluateAlerts(alertRules, players, existingAlerts);
    writeJson(STORAGE_KEYS.ALERTS, alerts);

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

  saveProfile(profile: Profile): Profile {
    writeJson(STORAGE_KEYS.PROFILE, profile);
    return profile;
  },

  clearProfile(): void {
    window.localStorage.removeItem(STORAGE_KEYS.PROFILE);
  },

  saveShortlists(shortlists: Shortlist[]): void {
    writeJson(STORAGE_KEYS.SHORTLISTS, shortlists);
  },

  saveShortlistItems(items: ShortlistItem[]): void {
    writeJson(STORAGE_KEYS.SHORTLIST_ITEMS, items);
  },

  saveAlertRules(rules: AlertRule[], players: EnrichedPlayer[], existingAlerts: Alert[]): Alert[] {
    writeJson(STORAGE_KEYS.ALERT_RULES, rules);
    const updatedAlerts = evaluateAlerts(rules, players, existingAlerts);
    writeJson(STORAGE_KEYS.ALERTS, updatedAlerts);
    return updatedAlerts;
  },

  saveAlerts(alerts: Alert[]): void {
    writeJson(STORAGE_KEYS.ALERTS, alerts);
  },
};
