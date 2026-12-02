import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Plus, Search, Trash2, UserPlus, X } from 'lucide-react';
import { formatRating } from '../core/ratingEngine';
import { EnrichedPlayer, Shortlist, ShortlistItem } from '../core/types';

interface ShortlistScreenProps {
  players: EnrichedPlayer[];
  shortlists: Shortlist[];
  shortlistItems: ShortlistItem[];
  onCreateShortlist: (name: string) => string;
  onDeleteShortlist: (shortlistId: string) => void;
  onAddPlayer: (shortlistId: string, playerId: string) => void;
  onRemoveItem: (itemId: string) => void;
  onMoveItem: (itemId: string, targetShortlistId: string) => void;
  onSelectPlayer: (playerId: string) => void;
}

export const ShortlistScreen: React.FC<ShortlistScreenProps> = ({
  players,
  shortlists,
  shortlistItems,
  onCreateShortlist,
  onDeleteShortlist,
  onAddPlayer,
  onRemoveItem,
  onMoveItem,
  onSelectPlayer,
}) => {
  const [selectedListId, setSelectedListId] = useState<string>(shortlists[0]?.id ?? '');
  const [newListOpen, setNewListOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [addPlayerOpen, setAddPlayerOpen] = useState(false);
  const [addQuery, setAddQuery] = useState('');
  const [movingItem, setMovingItem] = useState<{ item: ShortlistItem; playerName: string } | null>(null);

  const activeList = useMemo(
    () => shortlists.find((s) => s.id === selectedListId) ?? shortlists[0] ?? null,
    [shortlists, selectedListId]
  );

  const playerMap = useMemo(() => new Map(players.map((p) => [p.player.id, p])), [players]);

  const countByList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of shortlistItems) {
      counts.set(item.shortlist_id, (counts.get(item.shortlist_id) ?? 0) + 1);
    }
    return counts;
  }, [shortlistItems]);

  const activeItems = useMemo(() => {
    if (!activeList) return [];
    return shortlistItems
      .filter((item) => item.shortlist_id === activeList.id)
      .map((item) => ({
        item,
        enriched: playerMap.get(item.player_id),
      }))
      .filter((entry): entry is { item: ShortlistItem; enriched: EnrichedPlayer } => Boolean(entry.enriched));
  }, [activeList, shortlistItems, playerMap]);

  const existingIdsInActive = useMemo(
    () => new Set(activeItems.map((e) => e.enriched.player.id)),
    [activeItems]
  );

  const addCandidates = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    return players.filter((p) => {
      if (existingIdsInActive.has(p.player.id)) return false;
      if (!q) return true;
      return `${p.player.name} ${p.league.name} ${p.player.position}`.toLowerCase().includes(q);
    });
  }, [players, existingIdsInActive, addQuery]);

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const createdId = onCreateShortlist(trimmed);
    setSelectedListId(createdId);
    setNewListName('');
    setNewListOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Top action bar */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-[#A9B6C8] tabular-nums">
          {shortlists.length} {shortlists.length === 1 ? 'list' : 'lists'} saved offline
        </span>
        <button
          type="button"
          onClick={() => setNewListOpen(true)}
          aria-label="Create new shortlist"
          className="min-h-[44px] px-3.5 rounded-[10px] bg-[#3DDBA0] text-[#0F1B2D] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#3DDBA0]/90 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New list</span>
        </button>
      </div>

      {/* Horizontal List Tabs */}
      {shortlists.length > 0 ? (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {shortlists.map((list) => {
            const isActive = activeList?.id === list.id;
            const count = countByList.get(list.id) ?? 0;
            return (
              <button
                key={list.id}
                type="button"
                onClick={() => setSelectedListId(list.id)}
                aria-pressed={isActive}
                aria-label={`Select shortlist ${list.name} with ${count} players`}
                className={`min-h-[44px] px-4 rounded-[12px] border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-[#3DDBA0]/15 border-[#3DDBA0] text-[#3DDBA0]'
                    : 'bg-[#17263D] border-[#26364F] text-[#A9B6C8] hover:text-[#F2F5F9]'
                }`}
              >
                {list.name} ({count})
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Active List Controls & Cards */}
      {activeList ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setAddQuery('');
                setAddPlayerOpen(true);
              }}
              aria-label={`Add player to ${activeList.name}`}
              className="min-h-[48px] px-4 rounded-[12px] bg-[#17263D] border border-[#26364F] hover:border-[#3DDBA0] text-xs font-semibold text-[#3DDBA0] flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add player</span>
            </button>

            {shortlists.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  onDeleteShortlist(activeList.id);
                  const remaining = shortlists.filter((s) => s.id !== activeList.id);
                  setSelectedListId(remaining[0]?.id ?? '');
                }}
                aria-label={`Delete shortlist ${activeList.name}`}
                className="min-h-[48px] px-3 rounded-[10px] text-xs font-medium text-[#A9B6C8] hover:text-rose-400 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete list</span>
              </button>
            )}
          </div>

          {activeItems.length === 0 ? (
            <div className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-8 text-center">
              <p className="text-sm font-medium text-[#F2F5F9]">This shortlist is empty.</p>
              <p className="text-xs text-[#A9B6C8] mt-1">
                Tap &ldquo;Add player&rdquo; above or open any player profile to add them here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeItems.map(({ item, enriched }) => (
                <div
                  key={item.id}
                  className="bg-[#17263D] border border-[#26364F] rounded-[12px] p-3.5 space-y-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectPlayer(enriched.player.id)}
                    aria-label={`Open profile for ${enriched.player.name}`}
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] flex items-center justify-center text-xs font-bold text-[#F2F5F9] shrink-0"
                        aria-hidden="true"
                      >
                        {enriched.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#F2F5F9] truncate">
                          {enriched.player.name}
                        </div>
                        <div className="text-xs text-[#A9B6C8] truncate mt-0.5">
                          {enriched.player.position} · {enriched.league.name} · Age {enriched.age}
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-[8px] bg-[#3DDBA0]/12 border border-[#3DDBA0]/30 text-xs font-bold text-[#3DDBA0] tabular-nums shrink-0">
                      {formatRating(enriched.adjustedRating)}
                    </span>
                  </button>

                  <div className="pt-2 border-t border-[#26364F] flex items-center justify-end gap-4">
                    {shortlists.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMovingItem({ item, playerName: enriched.player.name })
                        }
                        aria-label={`Move ${enriched.player.name} to another shortlist`}
                        className="min-h-[40px] px-2 text-xs font-medium text-[#7AA7FF] hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Move</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${enriched.player.name} from ${activeList.name}`}
                      className="min-h-[40px] px-2 text-xs font-medium text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#17263D] border border-[#26364F] rounded-[14px] p-8 text-center">
          <p className="text-sm font-medium text-[#F2F5F9]">No shortlists yet.</p>
          <p className="text-xs text-[#A9B6C8] mt-1">Create a list to organize players offline.</p>
        </div>
      )}

      {/* New Shortlist Modal */}
      {newListOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create new shortlist"
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateList}
            className="w-full max-w-md bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#F2F5F9]">New shortlist</h3>
              <button
                type="button"
                onClick={() => setNewListOpen(false)}
                aria-label="Close new shortlist modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#A9B6C8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="new-shortlist-name" className="block text-xs font-medium text-[#A9B6C8] mb-1.5">
                List name
              </label>
              <input
                id="new-shortlist-name"
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="e.g. Fast wingers under 23"
                aria-label="Shortlist name"
                className="w-full min-h-[48px] px-3.5 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] placeholder-[#A9B6C8]/60 focus:outline-none focus:border-[#3DDBA0]"
                autoFocus
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setNewListOpen(false)}
                className="flex-1 min-h-[48px] rounded-[10px] border border-[#26364F] text-sm font-medium text-[#A9B6C8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] rounded-[10px] bg-[#3DDBA0] text-[#0F1B2D] text-sm font-semibold cursor-pointer"
              >
                Create list
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Player Modal */}
      {addPlayerOpen && activeList && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Add player to ${activeList.name}`}
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#17263D] border border-[#26364F] rounded-[14px] p-4 flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between pb-3 border-b border-[#26364F]">
              <h3 className="text-base font-semibold text-[#F2F5F9] truncate">
                Add to {activeList.name}
              </h3>
              <button
                type="button"
                onClick={() => setAddPlayerOpen(false)}
                aria-label="Close add player modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#A9B6C8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative my-3">
              <Search className="w-4 h-4 text-[#A9B6C8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={addQuery}
                onChange={(e) => setAddQuery(e.target.value)}
                placeholder="Search player..."
                aria-label="Search player to add"
                className="w-full min-h-[48px] pl-9 pr-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] text-sm text-[#F2F5F9] focus:outline-none focus:border-[#3DDBA0]"
              />
            </div>

            <div className="overflow-y-auto space-y-2 pr-1">
              {addCandidates.map((p) => (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    onAddPlayer(activeList.id, p.player.id);
                    setAddPlayerOpen(false);
                  }}
                  aria-label={`Add ${p.player.name} to shortlist`}
                  className="w-full min-h-[56px] p-3 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] hover:border-[#3DDBA0] flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F2F5F9] truncate">{p.player.name}</div>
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

      {/* Move Player Modal */}
      {movingItem && activeList && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Move player to another shortlist"
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#17263D] border border-[#26364F] rounded-[14px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#F2F5F9]">
                Move {movingItem.playerName}
              </h3>
              <button
                type="button"
                onClick={() => setMovingItem(null)}
                aria-label="Close move modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#A9B6C8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {shortlists
                .filter((s) => s.id !== activeList.id)
                .map((target) => (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      onMoveItem(movingItem.item.id, target.id);
                      setMovingItem(null);
                    }}
                    aria-label={`Move to ${target.name}`}
                    className="w-full min-h-[48px] px-4 rounded-[10px] bg-[#0F1B2D] border border-[#26364F] hover:border-[#3DDBA0] text-left text-sm font-medium text-[#F2F5F9] cursor-pointer"
                  >
                    {target.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
