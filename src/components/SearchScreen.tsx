import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { formatRating } from '../core/ratingEngine';
import { EnrichedPlayer, League, PositionCode, SearchFilters } from '../core/types';

interface SearchScreenProps {
  players: EnrichedPlayer[];
  leagues: League[];
  filters: SearchFilters;
  onChangeFilters: (next: SearchFilters) => void;
  onSelectPlayer: (playerId: string) => void;
}

const POSITIONS: (PositionCode | 'all')[] = ['all', 'FWD', 'MID', 'DEF', 'GK'];

export const SearchScreen: React.FC<SearchScreenProps> = ({
  players,
  leagues,
  filters,
  onChangeFilters,
  onSelectPlayer,
}) => {
  const [filterOpen, setFilterOpen] = useState(false);

  const countries = useMemo(() => {
    const set = new Set(leagues.map((l) => l.country));
    return Array.from(set).sort();
  }, [leagues]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.leagueId !== 'all') count++;
    if (filters.country !== 'all') count++;
    if (filters.position !== 'all') count++;
    if (filters.minAge !== null) count++;
    if (filters.maxAge !== null) count++;
    if (filters.minRating !== null) count++;
    return count;
  }, [filters]);

  const filteredPlayers = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return players.filter((item) => {
      if (q) {
        const hay = `${item.player.name} ${item.club.name} ${item.league.name} ${item.league.country} ${item.player.position}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.leagueId !== 'all' && item.league.id !== filters.leagueId) return false;
      if (filters.country !== 'all' && item.league.country !== filters.country) return false;
      if (filters.position !== 'all' && item.player.position !== filters.position) return false;
      if (filters.minAge !== null && item.age < filters.minAge) return false;
      if (filters.maxAge !== null && item.age > filters.maxAge) return false;
      if (filters.minRating !== null && item.adjustedRating < filters.minRating) return false;
      return true;
    });
  }, [players, filters]);

  const resetFilters = () => {
    onChangeFilters({
      query: filters.query,
      leagueId: 'all',
      country: 'all',
      position: 'all',
      minAge: null,
      maxAge: null,
      minRating: null,
    });
  };

  return (
    <div className="space-y-4">
      {/* Search bar + Filter toggle */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#A9B6C8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
            placeholder="Search player, club, or league..."
            aria-label="Search players by name, club, or league"
            className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-[12px] bg-[#17263D] border border-[#26364F] text-sm text-[#F2F5F9] placeholder-[#A9B6C8]/70 focus:outline-none focus:border-[#3DDBA0]"
          />
        </div>
        <button
          type="button"
          onClick={() => setFilterOpen((prev) => !prev)}
          aria-label="Toggle player filters"
          aria-expanded={filterOpen}
          className={`min-h-[48px] min-w-[48px] px-3.5 rounded-[12px] border flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer shrink-0 ${
            filterOpen || activeFilterCount > 0
              ? 'bg-[#3DDBA0]/15 border-[#3DDBA0] text-[#3DDBA0]'
              : 'bg-[#17263D] border-[#26364F] text-[#F2F5F9] hover:border-[#3DDBA0]/60'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline whitespace-nowrap">Filters</span>
          {activeFilterCount > 0 && (
            <span className="text-xs font-semibold tabular-nums">({activeFilterCount})</span>
          )}
        </button>
      </div>

      {/* Expandable Filter Panel */}
      {filterOpen && (
        <section
          aria-label="Player filters"
          className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F2F5F9]">Filter players</h2>
            <div className="flex items-center gap-3">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  aria-label="Clear all filters"
                  className="min-h-[36px] px-2 text-xs font-medium text-[#7AA7FF] hover:underline cursor-pointer"
                >
                  Reset all
                </button>
              )}
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[10px] text-[#A9B6C8] hover:text-[#F2F5F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* League */}
            <div>
              <label htmlFor="filter-league" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                League
              </label>
              <select
                id="filter-league"
                value={filters.leagueId}
                onChange={(e) => onChangeFilters({ ...filters, leagueId: e.target.value })}
                aria-label="Filter by league"
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
              >
                <option value="all">All leagues (3)</option>
                {leagues.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.gender === 'women' ? 'Women' : 'Men'})
                  </option>
                ))}
              </select>
            </div>

            {/* Country */}
            <div>
              <label htmlFor="filter-country" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                Country
              </label>
              <select
                id="filter-country"
                value={filters.country}
                onChange={(e) => onChangeFilters({ ...filters, country: e.target.value })}
                aria-label="Filter by country"
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
              >
                <option value="all">All countries</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Rating */}
            <div>
              <label htmlFor="filter-rating" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                Minimum adjusted rating
              </label>
              <select
                id="filter-rating"
                value={filters.minRating === null ? '' : String(filters.minRating)}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    minRating: e.target.value ? Number(e.target.value) : null,
                  })
                }
                aria-label="Minimum adjusted rating"
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
              >
                <option value="">Any rating</option>
                <option value="4">4.0 / 10 and above</option>
                <option value="5">5.0 / 10 and above</option>
                <option value="6">6.0 / 10 and above</option>
                <option value="7">7.0 / 10 and above</option>
              </select>
            </div>
          </div>

          {/* Position segmented buttons */}
          <div>
            <span className="block text-xs font-medium text-[#A9B6C8] mb-1.5">Position</span>
            <div className="flex flex-wrap gap-2">
              {POSITIONS.map((pos) => {
                const active = filters.position === pos;
                return (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, position: pos })}
                    aria-pressed={active}
                    aria-label={`Position ${pos === 'all' ? 'All' : pos}`}
                    className={`min-h-[48px] px-4 rounded-[10px] border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#3DDBA0]/15 border-[#3DDBA0] text-[#3DDBA0]'
                        : 'bg-[#0F1B2D] border-[#26364F] text-[#A9B6C8] hover:text-[#F2F5F9]'
                    }`}
                  >
                    {pos === 'all' ? 'All' : pos}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Age range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="filter-min-age" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                Min age
              </label>
              <input
                id="filter-min-age"
                type="number"
                min={15}
                max={45}
                value={filters.minAge ?? ''}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    minAge: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="16"
                aria-label="Minimum age"
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] tabular-nums focus:outline-none focus:border-[#3DDBA0]"
              />
            </div>
            <div>
              <label htmlFor="filter-max-age" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                Max age
              </label>
              <input
                id="filter-max-age"
                type="number"
                min={15}
                max={45}
                value={filters.maxAge ?? ''}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    maxAge: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="35"
                aria-label="Maximum age"
                className="w-full min-h-[48px] px-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] tabular-nums focus:outline-none focus:border-[#3DDBA0]"
              />
            </div>
          </div>
        </section>
      )}

      {/* Result Count Bar */}
      <div className="flex items-center justify-between text-xs text-[#A9B6C8] px-0.5">
        <span className="tabular-nums">
          Showing {filteredPlayers.length} of {players.length} players
        </span>
        <span>Sorted by league-adjusted rating</span>
      </div>

      {/* Results List */}
      {filteredPlayers.length === 0 ? (
        <div className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-8 text-center">
          <p className="text-sm font-medium text-[#F2F5F9]">No players match those filters.</p>
          <p className="text-xs text-[#A9B6C8] mt-1">
            Try widening your age range or clearing the minimum rating.
          </p>
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                query: '',
                leagueId: 'all',
                country: 'all',
                position: 'all',
                minAge: null,
                maxAge: null,
                minRating: null,
              })
            }
            aria-label="Clear search and filters"
            className="mt-4 min-h-[48px] px-5 rounded-[10px] bg-[#3DDBA0] text-[#0F1B2D] text-xs font-semibold cursor-pointer"
          >
            Reset search & filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPlayers.map((item) => (
            <button
              key={item.player.id}
              type="button"
              onClick={() => onSelectPlayer(item.player.id)}
              aria-label={`Open profile for ${item.player.name}, ${item.player.position}, ${item.league.name}, rating ${formatRating(item.adjustedRating)} out of 10`}
              className="w-full min-h-[72px] p-3.5 rounded-[12px] bg-[#17263D] border border-[#26364F] hover:border-[#3DDBA0]/70 active:scale-[0.99] transition-all text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] flex items-center justify-center text-xs font-bold text-[#F2F5F9] shrink-0"
                  aria-hidden="true"
                >
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F2F5F9] truncate">
                    {item.player.name}
                  </div>
                  <div className="text-xs text-[#A9B6C8] truncate mt-0.5">
                    {item.player.position} · {item.league.name}
                  </div>
                  <div className="text-xs text-[#A9B6C8] mt-0.5 tabular-nums">
                    Age {item.age} · {item.club.name}
                  </div>
                </div>
              </div>

              <div className="shrink-0 px-2.5 py-1.5 rounded-[10px] bg-[#3DDBA0]/12 border border-[#3DDBA0]/30 text-xs font-bold text-[#3DDBA0] tabular-nums whitespace-nowrap">
                {formatRating(item.adjustedRating)}/10
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
