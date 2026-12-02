import { AlertRule, Club, League, Player, PlayerSeasonStats, Shortlist, ShortlistItem } from './types';

export const SEED_LEAGUES: League[] = [
  {
    id: 'kpl',
    name: 'Kenyan Premier League',
    country: 'Kenya',
    strength_factor: 0.44,
    sport: 'football',
    gender: 'men',
  },
  {
    id: 'bcpl',
    name: 'Belgian Challenger Pro League',
    country: 'Belgium',
    strength_factor: 0.68,
    sport: 'football',
    gender: 'men',
  },
  {
    id: 'bfa1',
    name: 'Brasileirão Feminino A1',
    country: 'Brazil',
    strength_factor: 0.78,
    sport: 'football',
    gender: 'women',
  },
];

export const SEED_CLUBS: Club[] = [
  // Kenya (kpl)
  { id: 'kpl-1', name: 'Nairobi United FC', league_id: 'kpl' },
  { id: 'kpl-2', name: 'Mombasa Harbor FC', league_id: 'kpl' },
  { id: 'kpl-3', name: 'Kisumu Lake Stars', league_id: 'kpl' },
  { id: 'kpl-4', name: 'Eldoret Highlanders', league_id: 'kpl' },
  // Belgium (bcpl)
  { id: 'bcpl-1', name: 'Antwerp Dockers', league_id: 'bcpl' },
  { id: 'bcpl-2', name: 'Leuven City Sporting', league_id: 'bcpl' },
  { id: 'bcpl-3', name: 'Ghent Canal FC', league_id: 'bcpl' },
  { id: 'bcpl-4', name: 'Charleroi Athletic', league_id: 'bcpl' },
  // Brazil Women (bfa1)
  { id: 'bfa1-1', name: 'São Paulo Estrela', league_id: 'bfa1' },
  { id: 'bfa1-2', name: 'Rio Verde Feminino', league_id: 'bfa1' },
  { id: 'bfa1-3', name: 'Belo Horizonte Sol', league_id: 'bfa1' },
  { id: 'bfa1-4', name: 'Porto Alegre Mar', league_id: 'bfa1' },
];

interface RawSeedPlayer {
  id: string;
  name: string;
  dob: string;
  pos: 'FWD' | 'MID' | 'DEF' | 'GK';
  club: string;
  nat: string;
  min: number;
  g: number;
  sh: number;
  tb: number;
  kp: number;
}

const RAW_PLAYERS: RawSeedPlayer[] = [
  // === KENYAN PREMIER LEAGUE (20 fictional players) ===
  { id: 'p-kpl-01', name: 'Samuel Otieno', dob: '2006-03-14', pos: 'FWD', club: 'kpl-1', nat: 'Kenya', min: 1750, g: 14, sh: 63, tb: 117, kp: 26 },
  { id: 'p-kpl-02', name: 'Brian Wanjala', dob: '2003-07-22', pos: 'FWD', club: 'kpl-2', nat: 'Kenya', min: 1890, g: 11, sh: 54, tb: 92, kp: 21 },
  { id: 'p-kpl-03', name: 'Kelvin Ochieng', dob: '2007-01-09', pos: 'FWD', club: 'kpl-3', nat: 'Kenya', min: 1620, g: 9, sh: 49, tb: 88, kp: 24 },
  { id: 'p-kpl-04', name: 'Dennis Kiprop', dob: '2004-11-18', pos: 'FWD', club: 'kpl-4', nat: 'Kenya', min: 1440, g: 7, sh: 39, tb: 67, kp: 15 },
  { id: 'p-kpl-05', name: 'Victor Mutua', dob: '2001-05-03', pos: 'FWD', club: 'kpl-1', nat: 'Kenya', min: 1350, g: 5, sh: 33, tb: 58, kp: 14 },
  { id: 'p-kpl-06', name: 'Felix Kamau', dob: '2005-08-29', pos: 'MID', club: 'kpl-2', nat: 'Kenya', min: 1980, g: 6, sh: 41, tb: 62, kp: 47 },
  { id: 'p-kpl-07', name: 'Collins Barasa', dob: '2002-02-11', pos: 'MID', club: 'kpl-3', nat: 'Kenya', min: 1800, g: 4, sh: 34, tb: 48, kp: 42 },
  { id: 'p-kpl-08', name: 'Allan Mwangi', dob: '2004-06-19', pos: 'MID', club: 'kpl-4', nat: 'Kenya', min: 1710, g: 5, sh: 31, tb: 43, kp: 38 },
  { id: 'p-kpl-09', name: 'Peter Njoroge', dob: '2000-09-25', pos: 'MID', club: 'kpl-1', nat: 'Kenya', min: 1920, g: 3, sh: 28, tb: 39, kp: 36 },
  { id: 'p-kpl-10', name: 'Hassan Juma', dob: '2005-12-04', pos: 'MID', club: 'kpl-2', nat: 'Tanzania', min: 1530, g: 3, sh: 23, tb: 31, kp: 29 },
  { id: 'p-kpl-11', name: 'George Onyango', dob: '2003-04-17', pos: 'MID', club: 'kpl-3', nat: 'Kenya', min: 1440, g: 2, sh: 19, tb: 26, kp: 24 },
  { id: 'p-kpl-12', name: 'Eric Karanja', dob: '2001-10-08', pos: 'DEF', club: 'kpl-1', nat: 'Kenya', min: 2070, g: 2, sh: 16, tb: 28, kp: 24 },
  { id: 'p-kpl-13', name: 'Daniel Simiyu', dob: '2004-03-30', pos: 'DEF', club: 'kpl-2', nat: 'Kenya', min: 1890, g: 1, sh: 13, tb: 22, kp: 21 },
  { id: 'p-kpl-14', name: 'Benson Bett', dob: '1999-07-12', pos: 'DEF', club: 'kpl-4', nat: 'Kenya', min: 1980, g: 2, sh: 14, tb: 21, kp: 17 },
  { id: 'p-kpl-15', name: 'Josephat Kiplagat', dob: '2002-11-01', pos: 'DEF', club: 'kpl-3', nat: 'Kenya', min: 1710, g: 1, sh: 10, tb: 18, kp: 15 },
  { id: 'p-kpl-16', name: 'Moses Chege', dob: '2005-01-23', pos: 'DEF', club: 'kpl-1', nat: 'Kenya', min: 1530, g: 0, sh: 8, tb: 14, kp: 13 },
  { id: 'p-kpl-17', name: 'David Omwenga', dob: '2000-05-15', pos: 'DEF', club: 'kpl-4', nat: 'Kenya', min: 1620, g: 1, sh: 9, tb: 12, kp: 10 },
  { id: 'p-kpl-18', name: 'Stephen Waweru', dob: '1998-08-07', pos: 'GK', club: 'kpl-1', nat: 'Kenya', min: 2160, g: 0, sh: 0, tb: 0, kp: 4 },
  { id: 'p-kpl-19', name: 'Patrick Oduor', dob: '2001-02-28', pos: 'GK', club: 'kpl-2', nat: 'Kenya', min: 1980, g: 0, sh: 0, tb: 0, kp: 3 },
  { id: 'p-kpl-20', name: 'Francis Ndungu', dob: '2003-09-16', pos: 'GK', club: 'kpl-3', nat: 'Kenya', min: 1800, g: 0, sh: 0, tb: 0, kp: 2 },

  // === BELGIAN CHALLENGER PRO LEAGUE (20 fictional players) ===
  { id: 'p-bcpl-01', name: 'Luc Maes', dob: '2005-04-06', pos: 'FWD', club: 'bcpl-1', nat: 'Belgium', min: 1890, g: 12, sh: 58, tb: 106, kp: 29 },
  { id: 'p-bcpl-02', name: 'Thibo Vermeulen', dob: '2006-06-18', pos: 'FWD', club: 'bcpl-2', nat: 'Belgium', min: 1710, g: 10, sh: 51, tb: 95, kp: 27 },
  { id: 'p-bcpl-03', name: 'Wout Peeters', dob: '2004-02-24', pos: 'FWD', club: 'bcpl-3', nat: 'Belgium', min: 1800, g: 9, sh: 48, tb: 84, kp: 23 },
  { id: 'p-bcpl-04', name: 'Niels De Smet', dob: '2002-09-10', pos: 'FWD', club: 'bcpl-4', nat: 'Belgium', min: 1620, g: 7, sh: 41, tb: 70, kp: 18 },
  { id: 'p-bcpl-05', name: 'Yannick Lambert', dob: '2001-11-27', pos: 'FWD', club: 'bcpl-1', nat: 'France', min: 1440, g: 5, sh: 34, tb: 59, kp: 15 },
  { id: 'p-bcpl-06', name: 'Stijn Bogaert', dob: '2004-05-12', pos: 'MID', club: 'bcpl-2', nat: 'Belgium', min: 2070, g: 6, sh: 42, tb: 65, kp: 56 },
  { id: 'p-bcpl-07', name: 'Bram Willems', dob: '2003-08-03', pos: 'MID', club: 'bcpl-3', nat: 'Netherlands', min: 1980, g: 5, sh: 36, tb: 52, kp: 49 },
  { id: 'p-bcpl-08', name: 'Maxime Jacobs', dob: '2005-10-19', pos: 'MID', club: 'bcpl-4', nat: 'Belgium', min: 1800, g: 4, sh: 32, tb: 45, kp: 41 },
  { id: 'p-bcpl-09', name: 'Dries Claes', dob: '2001-01-30', pos: 'MID', club: 'bcpl-1', nat: 'Belgium', min: 1890, g: 4, sh: 29, tb: 41, kp: 38 },
  { id: 'p-bcpl-10', name: 'Sander Pauwels', dob: '2004-07-07', pos: 'MID', club: 'bcpl-2', nat: 'Belgium', min: 1530, g: 2, sh: 22, tb: 33, kp: 29 },
  { id: 'p-bcpl-11', name: 'Amadou Diallo', dob: '2006-02-14', pos: 'MID', club: 'bcpl-3', nat: 'Senegal', min: 1350, g: 2, sh: 18, tb: 25, kp: 23 },
  { id: 'p-bcpl-12', name: 'Kobe Janssens', dob: '2002-03-21', pos: 'DEF', club: 'bcpl-1', nat: 'Belgium', min: 2160, g: 2, sh: 17, tb: 31, kp: 29 },
  { id: 'p-bcpl-13', name: 'Ruben Martens', dob: '2003-12-09', pos: 'DEF', club: 'bcpl-2', nat: 'Belgium', min: 1980, g: 1, sh: 14, tb: 24, kp: 25 },
  { id: 'p-bcpl-14', name: 'Tom Van Dyck', dob: '1999-06-05', pos: 'DEF', club: 'bcpl-3', nat: 'Belgium', min: 2070, g: 2, sh: 15, tb: 22, kp: 19 },
  { id: 'p-bcpl-15', name: 'Hugo Lefevre', dob: '2004-09-17', pos: 'DEF', club: 'bcpl-4', nat: 'France', min: 1710, g: 1, sh: 11, tb: 18, kp: 16 },
  { id: 'p-bcpl-16', name: 'Lukas Goossens', dob: '2005-04-28', pos: 'DEF', club: 'bcpl-1', nat: 'Belgium', min: 1440, g: 0, sh: 8, tb: 13, kp: 12 },
  { id: 'p-bcpl-17', name: 'Joren De Vries', dob: '2000-10-13', pos: 'DEF', club: 'bcpl-4', nat: 'Netherlands', min: 1620, g: 1, sh: 9, tb: 12, kp: 11 },
  { id: 'p-bcpl-18', name: 'Matthias Hermans', dob: '1998-11-22', pos: 'GK', club: 'bcpl-1', nat: 'Belgium', min: 2250, g: 0, sh: 0, tb: 0, kp: 5 },
  { id: 'p-bcpl-19', name: 'Simon Aerts', dob: '2001-06-11', pos: 'GK', club: 'bcpl-2', nat: 'Belgium', min: 1980, g: 0, sh: 0, tb: 0, kp: 3 },
  { id: 'p-bcpl-20', name: 'Olivier Dupont', dob: '2003-01-19', pos: 'GK', club: 'bcpl-3', nat: 'Belgium', min: 1710, g: 0, sh: 0, tb: 0, kp: 2 },

  // === BRASILEIRÃO FEMININO A1 (20 fictional players - Women's league) ===
  { id: 'p-bfa1-01', name: 'Mariana Silva', dob: '2006-05-11', pos: 'FWD', club: 'bfa1-1', nat: 'Brazil', min: 1800, g: 14, sh: 64, tb: 118, kp: 33 },
  { id: 'p-bfa1-02', name: 'Camila Ferreira', dob: '2002-08-19', pos: 'FWD', club: 'bfa1-2', nat: 'Brazil', min: 1710, g: 11, sh: 55, tb: 98, kp: 28 },
  { id: 'p-bfa1-03', name: 'Beatriz Oliveira', dob: '2004-01-27', pos: 'FWD', club: 'bfa1-3', nat: 'Brazil', min: 1620, g: 9, sh: 47, tb: 85, kp: 24 },
  { id: 'p-bfa1-04', name: 'Larissa Rocha', dob: '2001-03-14', pos: 'FWD', club: 'bfa1-4', nat: 'Brazil', min: 1530, g: 7, sh: 40, tb: 71, kp: 19 },
  { id: 'p-bfa1-05', name: 'Fernanda Gomes', dob: '2005-07-02', pos: 'FWD', club: 'bfa1-1', nat: 'Brazil', min: 1350, g: 5, sh: 31, tb: 56, kp: 16 },
  { id: 'p-bfa1-06', name: 'Ana Costa', dob: '2003-04-08', pos: 'MID', club: 'bfa1-1', nat: 'Brazil', min: 1890, g: 7, sh: 44, tb: 72, kp: 63 },
  { id: 'p-bfa1-07', name: 'Juliana Ribeiro', dob: '2002-11-23', pos: 'MID', club: 'bfa1-2', nat: 'Brazil', min: 1800, g: 5, sh: 38, tb: 58, kp: 52 },
  { id: 'p-bfa1-08', name: 'Gabriela Martins', dob: '2005-02-15', pos: 'MID', club: 'bfa1-3', nat: 'Brazil', min: 1710, g: 4, sh: 33, tb: 49, kp: 45 },
  { id: 'p-bfa1-09', name: 'Paula Almeida', dob: '2000-09-29', pos: 'MID', club: 'bfa1-4', nat: 'Brazil', min: 1800, g: 4, sh: 30, tb: 44, kp: 41 },
  { id: 'p-bfa1-10', name: 'Rafaelly Lima', dob: '2004-12-06', pos: 'MID', club: 'bfa1-2', nat: 'Brazil', min: 1440, g: 3, sh: 23, tb: 33, kp: 30 },
  { id: 'p-bfa1-11', name: 'Sofia Herrera', dob: '2006-03-19', pos: 'MID', club: 'bfa1-3', nat: 'Argentina', min: 1350, g: 2, sh: 19, tb: 27, kp: 26 },
  { id: 'p-bfa1-12', name: 'Bruna Carvalho', dob: '2001-06-21', pos: 'DEF', club: 'bfa1-1', nat: 'Brazil', min: 1980, g: 2, sh: 18, tb: 33, kp: 31 },
  { id: 'p-bfa1-13', name: 'Luana Teixeira', dob: '2003-10-14', pos: 'DEF', club: 'bfa1-2', nat: 'Brazil', min: 1890, g: 2, sh: 15, tb: 26, kp: 26 },
  { id: 'p-bfa1-14', name: 'Tatiana Pereira', dob: '1999-05-08', pos: 'DEF', club: 'bfa1-3', nat: 'Brazil', min: 1980, g: 1, sh: 14, tb: 23, kp: 21 },
  { id: 'p-bfa1-15', name: 'Isabela Duarte', dob: '2004-08-25', pos: 'DEF', club: 'bfa1-4', nat: 'Brazil', min: 1710, g: 1, sh: 11, tb: 18, kp: 16 },
  { id: 'p-bfa1-16', name: 'Vitoria Nunes', dob: '2005-11-12', pos: 'DEF', club: 'bfa1-1', nat: 'Brazil', min: 1440, g: 0, sh: 8, tb: 14, kp: 13 },
  { id: 'p-bfa1-17', name: 'Clara Monteiro', dob: '2000-01-30', pos: 'DEF', club: 'bfa1-4', nat: 'Brazil', min: 1530, g: 1, sh: 8, tb: 12, kp: 11 },
  { id: 'p-bfa1-18', name: 'Aline Barros', dob: '1998-04-17', pos: 'GK', club: 'bfa1-1', nat: 'Brazil', min: 2070, g: 0, sh: 0, tb: 0, kp: 5 },
  { id: 'p-bfa1-19', name: 'Renata Castro', dob: '2001-09-03', pos: 'GK', club: 'bfa1-2', nat: 'Brazil', min: 1890, g: 0, sh: 0, tb: 0, kp: 3 },
  { id: 'p-bfa1-20', name: 'Helena Vieira', dob: '2003-07-26', pos: 'GK', club: 'bfa1-3', nat: 'Brazil', min: 1710, g: 0, sh: 0, tb: 0, kp: 2 },
];

export const SEED_PLAYERS: Player[] = RAW_PLAYERS.map((r) => ({
  id: r.id,
  name: r.name,
  date_of_birth: r.dob,
  position: r.pos,
  club_id: r.club,
  nationality: r.nat,
}));

export const SEED_SEASON_STATS: PlayerSeasonStats[] = RAW_PLAYERS.map((r) => ({
  player_id: r.id,
  season: '2026',
  minutes_played: r.min,
  goals: r.g,
  shots: r.sh,
  touches_in_box: r.tb,
  key_passes: r.kp,
}));

export const SEED_SHORTLISTS: Shortlist[] = [
  {
    id: 'sl-strikers-u21',
    name: 'Strikers under 21',
    created_at: '2026-11-28T10:00:00Z',
  },
  {
    id: 'sl-midfield-creators',
    name: 'Midfield creators',
    created_at: '2026-11-29T14:30:00Z',
  },
];

export const SEED_SHORTLIST_ITEMS: ShortlistItem[] = [
  { id: 'sli-1', shortlist_id: 'sl-strikers-u21', player_id: 'p-kpl-01', added_at: '2026-11-28T10:05:00Z' },
  { id: 'sli-2', shortlist_id: 'sl-strikers-u21', player_id: 'p-bcpl-02', added_at: '2026-11-28T10:06:00Z' },
  { id: 'sli-3', shortlist_id: 'sl-strikers-u21', player_id: 'p-bfa1-01', added_at: '2026-11-28T10:07:00Z' },
  { id: 'sli-4', shortlist_id: 'sl-midfield-creators', player_id: 'p-bfa1-06', added_at: '2026-11-29T14:35:00Z' },
  { id: 'sli-5', shortlist_id: 'sl-midfield-creators', player_id: 'p-bcpl-06', added_at: '2026-11-29T14:36:00Z' },
];

export const SEED_ALERT_RULES: AlertRule[] = [
  {
    id: 'rule-goals-060',
    stat: 'goals',
    operator: 'above',
    threshold: 0.6,
    league_id: null,
    enabled: true,
    created_at: '2026-11-30T09:00:00Z',
  },
  {
    id: 'rule-kp-250',
    stat: 'key_passes',
    operator: 'above',
    threshold: 2.5,
    league_id: null,
    enabled: true,
    created_at: '2026-11-30T09:05:00Z',
  },
  {
    id: 'rule-shots-300',
    stat: 'shots',
    operator: 'above',
    threshold: 3.0,
    league_id: 'kpl',
    enabled: false,
    created_at: '2026-11-30T09:10:00Z',
  },
];
