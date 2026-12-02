import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Info, Search, X } from 'lucide-react';
import { formatRating, formatStat, STAT_PER90_LABELS } from '../core/ratingEngine';
import { EnrichedPlayer, StatKey } from '../core/types';

interface CompareScreenProps {
  players: EnrichedPlayer[];
  player1Id: string;
  player2Id: string;
  onChangePlayer1: (id: string) => void;
  onChangePlayer2: (id: string) => void;
  onOpenMethod: () => void;
  onSelectPlayer: (id: string) => void;
}

const COMPARE_STATS: StatKey[] = ['goals', 'shots', 'touches_in_box', 'key_passes'];

export const CompareScreen: React.FC<CompareScreenProps> = ({
  players,
  player1Id,
  player2Id,
  onChangePlayer1,
  onChangePlayer2,
  onOpenMethod,
  onSelectPlayer,
}) => {
  const [swappingSlot, setSwappingSlot] = useState<1 | 2 | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');

  const player1 = useMemo(
    () => players.find((p) => p.player.id === player1Id) ?? players[0],
    [players, player1Id]
  );
  const player2 = useMemo(
    () => players.find((p) => p.player.id === player2Id) ?? players[1] ?? players[0],
    [players, player2Id]
  );

  const pickerResults = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) =>
      `${p.player.name} ${p.league.name} ${p.player.position}`.toLowerCase().includes(q)
    );
  }, [players, pickerQuery]);

  if (!player1 || !player2) return null;

  const firstName = (full: string) => full.split(' ')[0];

  return (
    <div className="space-y-4">
      {/* Header sub-bar */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#A9B6C8]">Values are scaled for league strength.</p>
        <button
          type="button"
          onClick={onOpenMethod}
          aria-label="Open Method explanation"
          className="min-h-[44px] px-3 rounded-[10px] bg-[#17263D] border border-[#26364F] text-xs font-medium text-[#7AA7FF] flex items-center gap-1.5 hover:border-[#7AA7FF] shrink-0 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Method</span>
        </button>
      </div>

      {/* Side-by-side Player Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Player 1 (Green #3DDBA0) */}
        <div className="bg-[#17263D] border border-[#3DDBA0] rounded-[14px] p-3.5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div
              className="w-9 h-9 rounded-full bg-[#3DDBA0]/15 border border-[#3DDBA0]/50 flex items-center justify-center text-xs font-bold text-[#3DDBA0]"
              aria-hidden="true"
            >
              {player1.initials}
            </div>
            <button
              type="button"
              onClick={() => {
                setPickerQuery('');
                setSwappingSlot(1);
              }}
              aria-label={`Swap player 1 (${player1.player.name})`}
              className="min-h-[40px] px-2.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-xs font-medium text-[#F2F5F9] hover:border-[#3DDBA0] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
              <span>Swap</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlayer(player1.player.id)}
            aria-label={`View profile of ${player1.player.name}`}
            className="text-left cursor-pointer"
          >
            <div className="text-sm font-bold text-[#F2F5F9] truncate">{player1.player.name}</div>
            <div className="text-xs text-[#A9B6C8] mt-0.5 truncate">
              {player1.player.position} · Age {player1.age}
            </div>
            <div className="text-xs text-[#A9B6C8] truncate">{player1.league.name}</div>
          </button>

          <div className="flex items-baseline gap-1 tabular-nums">
            <span className="text-2xl font-bold text-[#3DDBA0]">
              {formatRating(player1.adjustedRating)}
            </span>
            <span className="text-xs text-[#A9B6C8]">/ 10</span>
          </div>
        </div>

        {/* Player 2 (Blue #7AA7FF) */}
        <div className="bg-[#17263D] border border-[#7AA7FF] rounded-[14px] p-3.5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div
              className="w-9 h-9 rounded-full bg-[#7AA7FF]/15 border border-[#7AA7FF]/50 flex items-center justify-center text-xs font-bold text-[#7AA7FF]"
              aria-hidden="true"
            >
              {player2.initials}
            </div>
            <button
              type="button"
              onClick={() => {
                setPickerQuery('');
                setSwappingSlot(2);
              }}
              aria-label={`Swap player 2 (${player2.player.name})`}
              className="min-h-[40px] px-2.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-xs font-medium text-[#F2F5F9] hover:border-[#7AA7FF] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
              <span>Swap</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelectPlayer(player2.player.id)}
            aria-label={`View profile of ${player2.player.name}`}
            className="text-left cursor-pointer"
          >
            <div className="text-sm font-bold text-[#F2F5F9] truncate">{player2.player.name}</div>
            <div className="text-xs text-[#A9B6C8] mt-0.5 truncate">
              {player2.player.position} · Age {player2.age}
            </div>
            <div className="text-xs text-[#A9B6C8] truncate">{player2.league.name}</div>
          </button>

          <div className="flex items-baseline gap-1 tabular-nums">
            <span className="text-2xl font-bold text-[#7AA7FF]">
              {formatRating(player2.adjustedRating)}
            </span>
            <span className="text-xs text-[#A9B6C8]">/ 10</span>
          </div>
        </div>
      </div>

      {/* League Strength Adjustment Card */}
      <section className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-4 space-y-4">
        <div className="text-sm font-semibold text-[#F2F5F9]">League strength adjustment</div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#0F1B2D] border border-[#26364F] rounded-[10px] p-3">
            <div className="text-xs font-semibold text-[#3DDBA0] truncate">
              {firstName(player1.player.name)}
            </div>
            <div className="text-xs text-[#A9B6C8] mt-0.5 tabular-nums">
              Strength factor: {player1.league.strength_factor.toFixed(2)}
            </div>
          </div>

          <div className="bg-[#0F1B2D] border border-[#26364F] rounded-[10px] p-3">
            <div className="text-xs font-semibold text-[#7AA7FF] truncate">
              {firstName(player2.player.name)}
            </div>
            <div className="text-xs text-[#A9B6C8] mt-0.5 tabular-nums">
              Strength factor: {player2.league.strength_factor.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Horizontal Bars for each stat */}
        <div className="space-y-4 pt-1">
          {COMPARE_STATS.map((statKey) => {
            const val1 = player1.adjustedPer90[statKey];
            const val2 = player2.adjustedPer90[statKey];
            const maxVal = Math.max(val1, val2, 0.1);
            const pct1 = Math.max(6, Math.round((val1 / maxVal) * 100));
            const pct2 = Math.max(6, Math.round((val2 / maxVal) * 100));

            return (
              <div key={statKey} className="space-y-1.5">
                <div className="text-xs font-semibold text-[#F2F5F9]">
                  {STAT_PER90_LABELS[statKey]} (adjusted)
                </div>

                {/* Bar 1 */}
                <div className="flex items-center gap-3">
                  <span className="w-16 text-xs text-[#A9B6C8] truncate">
                    {firstName(player1.player.name)}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#0F1B2D] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3DDBA0] transition-all duration-200"
                      style={{ width: `${pct1}%` }}
                    />
                  </div>
                  <span className="w-11 text-right text-xs font-semibold text-[#3DDBA0] tabular-nums">
                    {formatStat(val1)}
                  </span>
                </div>

                {/* Bar 2 */}
                <div className="flex items-center gap-3">
                  <span className="w-16 text-xs text-[#A9B6C8] truncate">
                    {firstName(player2.player.name)}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#0F1B2D] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7AA7FF] transition-all duration-200"
                      style={{ width: `${pct2}%` }}
                    />
                  </div>
                  <span className="w-11 text-right text-xs font-semibold text-[#7AA7FF] tabular-nums">
                    {formatStat(val2)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Swap Player Picker Modal */}
      {swappingSlot !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Select player ${swappingSlot}`}
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#17263D] border border-[#26364F] rounded-[14px] p-4 flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between pb-3 border-b border-[#26364F]">
              <h3 className="text-base font-semibold text-[#F2F5F9]">
                Choose Player {swappingSlot}
              </h3>
              <button
                type="button"
                onClick={() => setSwappingSlot(null)}
                aria-label="Close player picker"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A9B6C8] hover:text-[#F2F5F9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative my-3">
              <Search
                className="w-4 h-4 text-[#A9B6C8] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Filter players..."
                aria-label="Filter players to compare"
                className="w-full min-h-[48px] pl-9 pr-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] placeholder-[#A9B6C8]/70 focus:outline-none focus:border-[#3DDBA0]"
              />
            </div>

            <div className="overflow-y-auto space-y-2 pr-1">
              {pickerResults.map((p) => (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    if (swappingSlot === 1) onChangePlayer1(p.player.id);
                    else onChangePlayer2(p.player.id);
                    setSwappingSlot(null);
                  }}
                  aria-label={`Select ${p.player.name}`}
                  className="w-full min-h-[56px] p-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] hover:border-[#3DDBA0] flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F2F5F9] truncate">
                      {p.player.name}
                    </div>
                    <div className="text-xs text-[#A9B6C8] truncate">
                      {p.player.position} · {p.league.name} · Age {p.age}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#3DDBA0] tabular-nums shrink-0">
                    {formatRating(p.adjustedRating)}/10
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
