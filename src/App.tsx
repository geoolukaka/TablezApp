import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Bookmark, GitCompare, Search } from 'lucide-react';
import { AlertsScreen } from './components/AlertsScreen';
import { CompareScreen } from './components/CompareScreen';
import { MethodScreen } from './components/MethodScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { PlayerProfileScreen } from './components/PlayerProfileScreen';
import { SearchScreen } from './components/SearchScreen';
import { ShortlistScreen } from './components/ShortlistScreen';
import { AlertRule, Profile, SearchFilters } from './core/types';
import { tablezRepository, TablezStoreSnapshot } from './data/storage';

type TabKey = 'search' | 'compare' | 'shortlist' | 'alerts';
type OverlayRoute =
  | { kind: 'none' }
  | { kind: 'profile'; playerId: string }
  | { kind: 'method' };

const TAB_ITEMS: { key: TabKey; label: string }[] = [
  { key: 'search', label: 'Search' },
  { key: 'compare', label: 'Compare' },
  { key: 'shortlist', label: 'Shortlist' },
  { key: 'alerts', label: 'Alerts' },
];

export default function App() {
  const [store, setStore] = useState<TablezStoreSnapshot>(() =>
    tablezRepository.initializeAndLoad()
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('search');
  const [overlay, setOverlay] = useState<OverlayRoute>({ kind: 'none' });

  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    leagueId: 'all',
    country: 'all',
    position: 'all',
    minAge: null,
    maxAge: null,
    minRating: null,
  });

  // Default compare pair: Samuel Otieno (Kenya) vs Luc Maes (Belgium)
  const [comparePlayer1Id, setComparePlayer1Id] = useState<string>('p-kpl-01');
  const [comparePlayer2Id, setComparePlayer2Id] = useState<string>('p-bcpl-01');

  // Support browser / Android back navigation when inside sub-screens
  useEffect(() => {
    const handlePopState = () => {
      setOverlay({ kind: 'none' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openProfile = (playerId: string) => {
    window.history.pushState({ overlay: 'profile', playerId }, '');
    setOverlay({ kind: 'profile', playerId });
  };

  const openMethod = () => {
    window.history.pushState({ overlay: 'method' }, '');
    setOverlay({ kind: 'method' });
  };

  const closeOverlay = () => {
    setOverlay({ kind: 'none' });
  };

  const handleSaveProfile = (profile: Profile) => {
    tablezRepository.saveProfile(profile);
    setStore((prev) => ({ ...prev, profile }));
    setEditingProfile(false);
  };

  const handleCompareFromProfile = (playerId: string) => {
    if (comparePlayer2Id === playerId) {
      // Already in slot 2; keep slot 1 distinct
    } else if (comparePlayer1Id !== playerId) {
      setComparePlayer1Id(playerId);
    }
    setOverlay({ kind: 'none' });
    setActiveTab('compare');
  };

  const handleToggleShortlistMembership = (shortlistId: string, playerId: string) => {
    const existing = store.shortlistItems.find(
      (i) => i.shortlist_id === shortlistId && i.player_id === playerId
    );
    const nextItems = existing
      ? store.shortlistItems.filter((i) => i.id !== existing.id)
      : [
          ...store.shortlistItems,
          {
            id: `sli-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            shortlist_id: shortlistId,
            player_id: playerId,
            added_at: new Date().toISOString(),
          },
        ];

    tablezRepository.saveShortlistItems(nextItems);
    setStore((prev) => ({ ...prev, shortlistItems: nextItems }));
  };

  const handleCreateShortlist = (name: string): string => {
    const id = `sl-${Date.now()}`;
    const nextShortlists = [
      ...store.shortlists,
      { id, name, created_at: new Date().toISOString() },
    ];
    tablezRepository.saveShortlists(nextShortlists);
    setStore((prev) => ({ ...prev, shortlists: nextShortlists }));
    return id;
  };

  const handleDeleteShortlist = (shortlistId: string) => {
    const nextShortlists = store.shortlists.filter((s) => s.id !== shortlistId);
    const nextItems = store.shortlistItems.filter((i) => i.shortlist_id !== shortlistId);
    tablezRepository.saveShortlists(nextShortlists);
    tablezRepository.saveShortlistItems(nextItems);
    setStore((prev) => ({
      ...prev,
      shortlists: nextShortlists,
      shortlistItems: nextItems,
    }));
  };

  const handleAddPlayerToShortlist = (shortlistId: string, playerId: string) => {
    const already = store.shortlistItems.some(
      (i) => i.shortlist_id === shortlistId && i.player_id === playerId
    );
    if (already) return;
    const nextItems = [
      ...store.shortlistItems,
      {
        id: `sli-${Date.now()}`,
        shortlist_id: shortlistId,
        player_id: playerId,
        added_at: new Date().toISOString(),
      },
    ];
    tablezRepository.saveShortlistItems(nextItems);
    setStore((prev) => ({ ...prev, shortlistItems: nextItems }));
  };

  const handleRemoveShortlistItem = (itemId: string) => {
    const nextItems = store.shortlistItems.filter((i) => i.id !== itemId);
    tablezRepository.saveShortlistItems(nextItems);
    setStore((prev) => ({ ...prev, shortlistItems: nextItems }));
  };

  const handleMoveShortlistItem = (itemId: string, targetShortlistId: string) => {
    const moving = store.shortlistItems.find((i) => i.id === itemId);
    if (!moving) return;
    const alreadyInTarget = store.shortlistItems.some(
      (i) => i.shortlist_id === targetShortlistId && i.player_id === moving.player_id
    );
    const nextItems = alreadyInTarget
      ? store.shortlistItems.filter((i) => i.id !== itemId)
      : store.shortlistItems.map((i) =>
          i.id === itemId ? { ...i, shortlist_id: targetShortlistId } : i
        );
    tablezRepository.saveShortlistItems(nextItems);
    setStore((prev) => ({ ...prev, shortlistItems: nextItems }));
  };

  const handleToggleRule = (ruleId: string) => {
    const nextRules = store.alertRules.map((r) =>
      r.id === ruleId ? { ...r, enabled: !r.enabled } : r
    );
    const nextAlerts = tablezRepository.saveAlertRules(nextRules, store.players, store.alerts);
    setStore((prev) => ({ ...prev, alertRules: nextRules, alerts: nextAlerts }));
  };

  const handleCreateRule = (ruleInput: Omit<AlertRule, 'id' | 'created_at' | 'enabled'>) => {
    const newRule: AlertRule = {
      ...ruleInput,
      id: `rule-${Date.now()}`,
      enabled: true,
      created_at: new Date().toISOString(),
    };
    const nextRules = [newRule, ...store.alertRules];
    const nextAlerts = tablezRepository.saveAlertRules(nextRules, store.players, store.alerts);
    setStore((prev) => ({ ...prev, alertRules: nextRules, alerts: nextAlerts }));
  };

  const handleDeleteRule = (ruleId: string) => {
    const nextRules = store.alertRules.filter((r) => r.id !== ruleId);
    const nextAlerts = tablezRepository.saveAlertRules(nextRules, store.players, store.alerts);
    setStore((prev) => ({ ...prev, alertRules: nextRules, alerts: nextAlerts }));
  };

  const handleMarkAllRead = () => {
    const nextAlerts = store.alerts.map((a) => ({ ...a, read: true }));
    tablezRepository.saveAlerts(nextAlerts);
    setStore((prev) => ({ ...prev, alerts: nextAlerts }));
  };

  const unreadAlertCount = useMemo(
    () => store.alerts.filter((a) => !a.read).length,
    [store.alerts]
  );

  const selectedPlayer = useMemo(() => {
    if (overlay.kind !== 'profile') return null;
    return store.players.find((p) => p.player.id === overlay.playerId) ?? null;
  }, [overlay, store.players]);

  if (!store.profile || editingProfile) {
    return (
      <OnboardingScreen
        initialProfile={store.profile}
        onSave={handleSaveProfile}
        onCancel={store.profile ? () => setEditingProfile(false) : undefined}
      />
    );
  }

  const roleLabel =
    store.profile.role.charAt(0).toUpperCase() + store.profile.role.slice(1);

  const pageTitle =
    overlay.kind === 'profile'
      ? 'Player profile'
      : overlay.kind === 'method'
        ? 'Method'
        : activeTab === 'search'
          ? 'Search players'
          : activeTab === 'compare'
            ? 'Compare'
            : activeTab === 'shortlist'
              ? 'Shortlists'
              : 'Stat alerts';

  const renderTabIcon = (key: TabKey, active: boolean) => {
    const colorClass = active ? 'text-[#3DDBA0]' : 'text-[#A9B6C8]';
    if (key === 'search') return <Search className={`w-5 h-5 ${colorClass}`} aria-hidden="true" />;
    if (key === 'compare') return <GitCompare className={`w-5 h-5 ${colorClass}`} aria-hidden="true" />;
    if (key === 'shortlist') return <Bookmark className={`w-5 h-5 ${colorClass}`} aria-hidden="true" />;
    return <Bell className={`w-5 h-5 ${colorClass}`} aria-hidden="true" />;
  };

  return (
    <div className="min-h-screen bg-[#0F1B2D] text-[#F2F5F9] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0F1B2D]/95 backdrop-blur-md border-b border-[#26364F]">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setOverlay({ kind: 'none' });
              setActiveTab('search');
            }}
            aria-label="Tablez home"
            className="text-lg font-bold tracking-tight text-[#F2F5F9] whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <span className="text-[#3DDBA0]">Tablez</span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {TAB_ITEMS.map((tab) => {
              const isActive = overlay.kind === 'none' && activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setOverlay({ kind: 'none' });
                    setActiveTab(tab.key);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#3DDBA0] border-b-2 border-[#3DDBA0]'
                      : 'text-[#A9B6C8] hover:text-[#F2F5F9]'
                  }`}
                >
                  {tab.label}
                  {tab.key === 'alerts' && unreadAlertCount > 0 ? ` (${unreadAlertCount})` : ''}
                </button>
              );
            })}
            <button
              type="button"
              onClick={openMethod}
              aria-current={overlay.kind === 'method' ? 'page' : undefined}
              className={`min-h-[44px] px-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                overlay.kind === 'method'
                  ? 'text-[#3DDBA0] border-b-2 border-[#3DDBA0]'
                  : 'text-[#A9B6C8] hover:text-[#F2F5F9]'
              }`}
            >
              Method
            </button>
          </nav>

          {/* Zone 3: Single Primary Profile Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setEditingProfile(true)}
              aria-label={`Edit local profile for ${store.profile.name}`}
              className="min-h-[40px] px-3 rounded-[10px] bg-[#17263D] border border-[#26364F] text-xs font-medium text-[#F2F5F9] hover:border-[#3DDBA0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {store.profile.name} · {roleLabel}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-4 pb-24 md:pb-10">
        {/* Screen Title + Mandatory "Sample data" label on every screen */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <h1 className="text-xl font-bold tracking-tight text-[#F2F5F9]">{pageTitle}</h1>
          <div className="flex items-center gap-3 shrink-0">
            {overlay.kind === 'none' && activeTab === 'search' && (
              <button
                type="button"
                onClick={openMethod}
                aria-label="Open Method page"
                className="md:hidden min-h-[36px] px-2 text-xs font-medium text-[#7AA7FF] hover:underline cursor-pointer"
              >
                Method
              </button>
            )}
            <span className="text-xs font-medium text-[#A9B6C8] whitespace-nowrap">
              Sample data
            </span>
          </div>
        </div>

        {overlay.kind === 'profile' && selectedPlayer ? (
          <PlayerProfileScreen
            player={selectedPlayer}
            shortlists={store.shortlists}
            shortlistItems={store.shortlistItems}
            onBack={closeOverlay}
            onCompare={handleCompareFromProfile}
            onToggleShortlistMembership={handleToggleShortlistMembership}
            onOpenMethod={openMethod}
          />
        ) : overlay.kind === 'method' ? (
          <MethodScreen leagues={store.leagues} onBack={closeOverlay} />
        ) : activeTab === 'search' ? (
          <SearchScreen
            players={store.players}
            leagues={store.leagues}
            filters={filters}
            onChangeFilters={setFilters}
            onSelectPlayer={openProfile}
          />
        ) : activeTab === 'compare' ? (
          <CompareScreen
            players={store.players}
            player1Id={comparePlayer1Id}
            player2Id={comparePlayer2Id}
            onChangePlayer1={setComparePlayer1Id}
            onChangePlayer2={setComparePlayer2Id}
            onOpenMethod={openMethod}
            onSelectPlayer={openProfile}
          />
        ) : activeTab === 'shortlist' ? (
          <ShortlistScreen
            players={store.players}
            shortlists={store.shortlists}
            shortlistItems={store.shortlistItems}
            onCreateShortlist={handleCreateShortlist}
            onDeleteShortlist={handleDeleteShortlist}
            onAddPlayer={handleAddPlayerToShortlist}
            onRemoveItem={handleRemoveShortlistItem}
            onMoveItem={handleMoveShortlistItem}
            onSelectPlayer={openProfile}
          />
        ) : (
          <AlertsScreen
            alerts={store.alerts}
            rules={store.alertRules}
            leagues={store.leagues}
            onToggleRule={handleToggleRule}
            onCreateRule={handleCreateRule}
            onDeleteRule={handleDeleteRule}
            onMarkAllRead={handleMarkAllRead}
            onSelectPlayer={openProfile}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Search, Compare, Shortlist, Alerts) */}
      <nav
        aria-label="Mobile bottom tabs"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F1B2D]/95 backdrop-blur-md border-t border-[#26364F]"
      >
        <div className="grid grid-cols-4 h-16">
          {TAB_ITEMS.map((tab) => {
            const isActive = overlay.kind === 'none' && activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setOverlay({ kind: 'none' });
                  setActiveTab(tab.key);
                }}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
                className="min-h-[48px] flex flex-col items-center justify-center gap-1 relative cursor-pointer"
              >
                <div className="relative">
                  {renderTabIcon(tab.key, isActive)}
                  {tab.key === 'alerts' && unreadAlertCount > 0 && (
                    <span
                      aria-label={`${unreadAlertCount} unread alerts`}
                      className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#3DDBA0] text-[#0F1B2D] text-[10px] font-bold flex items-center justify-center tabular-nums"
                    >
                      {unreadAlertCount}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] font-medium whitespace-nowrap ${
                    isActive ? 'text-[#3DDBA0]' : 'text-[#A9B6C8]'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
