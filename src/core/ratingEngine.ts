import {
  Club,
  EnrichedPlayer,
  League,
  Per90Stats,
  Player,
  PlayerSeasonStats,
  PositionCode,
  StatKey,
} from './types';

/**
 * PLACEHOLDER RATING ENGINE (v0.1)
 *
 * Isolated in a single module so a real statistical model or server API
 * can replace it later without changing any UI screens.
 *
 * Steps:
 * 1. Convert raw season stats to per-90: stat / (minutes_played / 90).
 * 2. Compare each player with peers in the same position and same league (percentile).
 * 3. Multiply by league.strength_factor and map to a 0.0 - 10.0 scale.
 */

const POSITION_WEIGHTS: Record<PositionCode, Record<StatKey, number>> = {
  FWD: {
    goals: 0.42,
    shots: 0.24,
    touches_in_box: 0.22,
    key_passes: 0.12,
  },
  MID: {
    goals: 0.22,
    shots: 0.18,
    touches_in_box: 0.18,
    key_passes: 0.42,
  },
  DEF: {
    goals: 0.18,
    shots: 0.18,
    touches_in_box: 0.24,
    key_passes: 0.4,
  },
  GK: {
    goals: 0.05,
    shots: 0.05,
    touches_in_box: 0.1,
    key_passes: 0.8,
  },
};

export const STAT_LABELS: Record<StatKey, string> = {
  goals: 'Goals',
  shots: 'Shots',
  touches_in_box: 'Touches in box',
  key_passes: 'Key passes',
};

export const STAT_PER90_LABELS: Record<StatKey, string> = {
  goals: 'Goals per 90',
  shots: 'Shots per 90',
  touches_in_box: 'Touches in box per 90',
  key_passes: 'Key passes per 90',
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'PL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function calculateAge(dateOfBirth: string, referenceDate = new Date('2026-12-01')): number {
  const dob = new Date(dateOfBirth);
  let age = referenceDate.getFullYear() - dob.getFullYear();
  const monthDiff = referenceDate.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

export function calculatePer90(stats: PlayerSeasonStats): Per90Stats {
  const nineties = stats.minutes_played / 90;
  if (nineties <= 0) {
    return { goals: 0, shots: 0, touches_in_box: 0, key_passes: 0 };
  }
  return {
    goals: stats.goals / nineties,
    shots: stats.shots / nineties,
    touches_in_box: stats.touches_in_box / nineties,
    key_passes: stats.key_passes / nineties,
  };
}

export function calculateLeagueAdjustedPer90(per90: Per90Stats, strengthFactor: number): Per90Stats {
  const sf = Math.max(0.1, Math.min(1.0, strengthFactor));
  return {
    goals: per90.goals * sf,
    shots: per90.shots * sf,
    touches_in_box: per90.touches_in_box * sf,
    key_passes: per90.key_passes * sf,
  };
}

function getCompositeRawScore(per90: Per90Stats, position: PositionCode): number {
  const w = POSITION_WEIGHTS[position];
  // Normalize each stat roughly to typical 90-min attacking/creative output ranges
  return (
    (per90.goals / 0.8) * w.goals +
    (per90.shots / 3.5) * w.shots +
    (per90.touches_in_box / 6.5) * w.touches_in_box +
    (per90.key_passes / 2.8) * w.key_passes
  );
}

export function computeEnrichedPlayers(
  leagues: League[],
  clubs: Club[],
  players: Player[],
  seasonStats: PlayerSeasonStats[]
): EnrichedPlayer[] {
  const leagueMap = new Map(leagues.map((l) => [l.id, l]));
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const statsMap = new Map(seasonStats.map((s) => [s.player_id, s]));

  interface Intermediate {
    player: Player;
    club: Club;
    league: League;
    stats: PlayerSeasonStats;
    per90: Per90Stats;
    adjustedPer90: Per90Stats;
    composite: number;
  }

  const items: Intermediate[] = [];

  for (const player of players) {
    const club = clubMap.get(player.club_id);
    if (!club) continue;
    const league = leagueMap.get(club.league_id);
    if (!league) continue;
    const stats = statsMap.get(player.id);
    if (!stats) continue;

    const per90 = calculatePer90(stats);
    const adjustedPer90 = calculateLeagueAdjustedPer90(per90, league.strength_factor);
    const composite = getCompositeRawScore(per90, player.position);

    items.push({
      player,
      club,
      league,
      stats,
      per90,
      adjustedPer90,
      composite,
    });
  }

  // Group by (league_id, position) to compute positional percentiles
  const groupScores = new Map<string, number[]>();
  for (const item of items) {
    const key = `${item.league.id}::${item.player.position}`;
    const list = groupScores.get(key) ?? [];
    list.push(item.composite);
    groupScores.set(key, list);
  }
  for (const [, list] of groupScores) {
    list.sort((a, b) => a - b);
  }

  return items
    .map((item) => {
      const key = `${item.league.id}::${item.player.position}`;
      const sorted = groupScores.get(key) ?? [item.composite];

      let percentile = 0.5;
      if (sorted.length > 1) {
        const belowCount = sorted.filter((val) => val < item.composite).length;
        const equalCount = sorted.filter((val) => val === item.composite).length;
        percentile = (belowCount + 0.5 * (equalCount - 1)) / (sorted.length - 1);
      }

      // Step 3: Blend within-league positional rank (0.45..1.00) and multiply by strength_factor
      // then calibrate onto a 0 - 10 scouting rating scale.
      const withinLeagueIndex = 0.45 + 0.55 * percentile;
      const rawScaled = withinLeagueIndex * item.league.strength_factor * 12.7;
      const adjustedRating = Math.round(Math.max(1.0, Math.min(9.8, rawScaled)) * 10) / 10;

      return {
        player: item.player,
        club: item.club,
        league: item.league,
        stats: item.stats,
        age: calculateAge(item.player.date_of_birth),
        initials: getInitials(item.player.name),
        per90: item.per90,
        adjustedPer90: item.adjustedPer90,
        positionPercentile: percentile,
        adjustedRating,
      };
    })
    .sort((a, b) => b.adjustedRating - a.adjustedRating);
}

export function formatStat(value: number, decimals = 2): string {
  return value.toFixed(decimals);
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}
