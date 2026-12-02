import React, { useState } from 'react';
import { ArrowLeft, Check, GitCompare, ListPlus } from 'lucide-react';
import { formatRating, formatStat } from '../core/ratingEngine';
import { EnrichedPlayer, Shortlist, ShortlistItem } from '../core/types';

interface PlayerProfileScreenProps {
  player: EnrichedPlayer;
  shortlists: Shortlist[];
  shortlistItems: ShortlistItem[];
  onBack: () => void;
  onCompare: (playerId: string) => void;
  onToggleShortlistMembership: (shortlistId: string, playerId: string) => void;
  onOpenMethod: () => void;
}

export const PlayerProfileScreen: React.FC<PlayerProfileScreenProps> = ({
  player,
  shortlists,
  shortlistItems,
  onBack,
  onCompare,
  onToggleShortlistMembership,
  onOpenMethod,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);

  const statGrid = [
    {
      label: 'Goals',
      adj: player.adjustedPer90.goals,
      raw: player.per90.goals,
      total: player.stats.goals,
    },
    {
      label: 'Shots',
      adj: player.adjustedPer90.shots,
      raw: player.per90.shots,
      total: player.stats.shots,
    },
    {
      label: 'Touches in box',
      adj: player.adjustedPer90.touches_in_box,
      raw: player.per90.touches_in_box,
      total: player.stats.touches_in_box,
    },
    {
      label: 'Key passes',
      adj: player.adjustedPer90.key_passes,
      raw: player.per90.key_passes,
      total: player.stats.key_passes,
    },
  ];

  const memberShortlistIds = new Set(
    shortlistItems.filter((i) => i.player_id === player.player.id).map((i) => i.shortlist_id)
  );

  return (
    <div className="space-y-4">
      {/* Top back bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back to previous screen"
          className="min-h-[48px] px-3 -ml-2 rounded-[10px] flex items-center gap-2 text-sm font-medium text-[#A9B6C8] hover:text-[#F2F5F9] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onOpenMethod}
          aria-label="How the league adjustment works"
          className="min-h-[48px] px-3 rounded-[10px] text-xs font-medium text-[#7AA7FF] hover:underline cursor-pointer"
        >
          Method
        </button>
      </div>

      {/* Player Header + Rating Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <section className="lg:col-span-2 bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-14 h-14 rounded-[12px] bg-[#0F1B2D] border border-[#26364F] flex items-center justify-center text-base font-bold text-[#3DDBA0] shrink-0"
              aria-hidden="true"
            >
              {player.initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-[#F2F5F9] tracking-tight">
                {player.player.name}
              </h1>
              <p className="text-sm text-[#A9B6C8] mt-1">
                {player.player.position} · Age {player.age} · {player.club.name}
              </p>
              <p className="text-xs text-[#A9B6C8] mt-1">
                {player.league.name} ({player.league.country}) ·{' '}
                {player.league.gender === 'women' ? "Women's division" : "Men's division"}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#26364F] flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9B6C8] tabular-nums">
            <span>Season {player.stats.season}</span>
            <span>{player.stats.minutes_played} minutes played</span>
            <span>League strength factor: {player.league.strength_factor.toFixed(2)}</span>
          </div>
        </section>

        {/* Big League-adjusted rating */}
        <section className="bg-[#17263D] border border-[#3DDBA0]/40 rounded-[14px] p-5 flex flex-col justify-center">
          <div className="text-xs font-medium text-[#A9B6C8]">League-adjusted rating</div>
          <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-4xl font-bold text-[#3DDBA0]">
              {formatRating(player.adjustedRating)}
            </span>
            <span className="text-lg font-medium text-[#A9B6C8]">/ 10</span>
          </div>
          <p className="text-xs text-[#A9B6C8] mt-2 leading-relaxed">
            Stats scaled for league strength.
          </p>
        </section>
      </div>

      {/* 2x2 Grid of Per-90 Stats */}
      <section aria-label="Per 90 statistics">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-semibold text-[#F2F5F9]">Per-90 statistics</h2>
          <span className="text-xs text-[#A9B6C8]">Adjusted vs raw per 90</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {statGrid.map((stat) => (
            <div
              key={stat.label}
              className="bg-[#17263D] border border-[#26364F] rounded-[12px] p-4"
            >
              <div className="text-xs font-medium text-[#A9B6C8]">{stat.label}</div>
              <div className="mt-1.5 text-2xl font-bold text-[#F2F5F9] tabular-nums">
                {formatStat(stat.adj)}
                <span className="text-xs font-normal text-[#A9B6C8] ml-1">adj/90</span>
              </div>
              <div className="mt-1.5 text-xs text-[#A9B6C8] tabular-nums">
                Raw: {formatStat(stat.raw)}/90 · Total: {stat.total}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Primary Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => onCompare(player.player.id)}
          aria-label={`Compare ${player.player.name} with another player`}
          className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-[#3DDBA0] text-[#0F1B2D] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#3DDBA0]/90 cursor-pointer"
        >
          <GitCompare className="w-4 h-4" aria-hidden="true" />
          <span>Compare</span>
        </button>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          aria-label={`Add ${player.player.name} to shortlist`}
          className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-[#17263D] border border-[#26364F] text-[#F2F5F9] font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#7AA7FF] cursor-pointer"
        >
          <ListPlus className="w-4 h-4 text-[#7AA7FF]" aria-hidden="true" />
          <span>
            {memberShortlistIds.size > 0
              ? `In ${memberShortlistIds.size} shortlist${memberShortlistIds.size > 1 ? 's' : ''}`
              : 'Add to shortlist'}
          </span>
        </button>
      </div>

      {/* Add to shortlist modal */}
      {pickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose shortlist"
          className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#F2F5F9]">Add to shortlist</h3>
              <p className="text-xs text-[#A9B6C8] mt-1">
                Select lists for {player.player.name}.
              </p>
            </div>

            {shortlists.length === 0 ? (
              <p className="text-xs text-[#A9B6C8]">
                No shortlists created yet. Create one in the Shortlist tab.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {shortlists.map((list) => {
                  const isInList = memberShortlistIds.has(list.id);
                  return (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => onToggleShortlistMembership(list.id, player.player.id)}
                      aria-label={`${isInList ? 'Remove from' : 'Add to'} ${list.name}`}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-[10px] border flex items-center justify-between text-sm font-medium cursor-pointer ${
                        isInList
                          ? 'bg-[#3DDBA0]/12 border-[#3DDBA0] text-[#F2F5F9]'
                          : 'bg-[#0F1B2D] border-[#26364F] text-[#F2F5F9]'
                      }`}
                    >
                      <span>{list.name}</span>
                      {isInList && <Check className="w-4 h-4 text-[#3DDBA0]" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              aria-label="Done choosing shortlists"
              className="w-full min-h-[48px] rounded-[10px] bg-[#3DDBA0] text-[#0F1B2D] text-sm font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
