export type SportType = 'football';
export type GenderDivision = 'men' | 'women';
export type PositionCode = 'FWD' | 'MID' | 'DEF' | 'GK';
export type UserRole = 'agent' | 'academy' | 'club';
export type StatKey = 'goals' | 'shots' | 'touches_in_box' | 'key_passes';
export type AlertOperator = 'above' | 'below';

export interface League {
  id: string;
  name: string;
  country: string;
  strength_factor: number; // 0.1 to 1.0
  sport: SportType;
  gender: GenderDivision;
}

export interface Club {
  id: string;
  name: string;
  league_id: string;
}

export interface Player {
  id: string;
  name: string;
  date_of_birth: string; // YYYY-MM-DD
  position: PositionCode;
  club_id: string;
  nationality?: string;
}

export interface PlayerSeasonStats {
  player_id: string;
  season: string;
  minutes_played: number;
  goals: number;
  shots: number;
  touches_in_box: number;
  key_passes: number;
  // Extensible map for future metrics without schema rebuilds
  extra_stats?: Record<string, number>;
}

export interface Profile {
  name: string;
  role: UserRole;
  created_at: string;
}

export interface Shortlist {
  id: string;
  name: string;
  created_at: string;
}

export interface ShortlistItem {
  id: string;
  shortlist_id: string;
  player_id: string;
  added_at: string;
}

export interface AlertRule {
  id: string;
  stat: StatKey;
  operator: AlertOperator;
  threshold: number;
  league_id: string | null;
  enabled: boolean;
  created_at: string;
}

export interface Alert {
  id: string;
  rule_id: string;
  player_id: string;
  player_name: string;
  league_name: string;
  stat: StatKey;
  operator: AlertOperator;
  threshold: number;
  actual_value: number;
  triggered_at: string;
  read: boolean;
}

export interface Per90Stats {
  goals: number;
  shots: number;
  touches_in_box: number;
  key_passes: number;
}

export interface EnrichedPlayer {
  player: Player;
  club: Club;
  league: League;
  stats: PlayerSeasonStats;
  age: number;
  initials: string;
  per90: Per90Stats;
  adjustedPer90: Per90Stats;
  positionPercentile: number; // 0.0 to 1.0 within (league, position)
  adjustedRating: number; // 0.0 to 10.0
}

export interface SearchFilters {
  query: string;
  leagueId: string | 'all';
  country: string | 'all';
  position: PositionCode | 'all';
  minAge: number | null;
  maxAge: number | null;
  minRating: number | null;
}
