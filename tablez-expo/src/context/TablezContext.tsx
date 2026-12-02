import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Alert,
  AlertRule,
  Club,
  EnrichedPlayer,
  League,
  Profile,
  Shortlist,
  ShortlistItem,
} from '../core/types';
import { tablezRepository } from '../data/storage';

interface TablezContextValue {
  ready: boolean;
  profile: Profile | null;
  leagues: League[];
  clubs: Club[];
  players: EnrichedPlayer[];
  shortlists: Shortlist[];
  shortlistItems: ShortlistItem[];
  alertRules: AlertRule[];
  alerts: Alert[];
  comparePlayer1Id: string;
  comparePlayer2Id: string;
  setComparePlayer1Id: (id: string) => void;
  setComparePlayer2Id: (id: string) => void;
  saveProfile: (profile: Profile) => Promise<void>;
  createShortlist: (name: string) => Promise<string>;
  deleteShortlist: (shortlistId: string) => Promise<void>;
  addPlayerToShortlist: (shortlistId: string, playerId: string) => Promise<void>;
  toggleShortlistMembership: (shortlistId: string, playerId: string) => Promise<void>;
  removeShortlistItem: (itemId: string) => Promise<void>;
  moveShortlistItem: (itemId: string, targetShortlistId: string) => Promise<void>;
  toggleAlertRule: (ruleId: string) => Promise<void>;
  createAlertRule: (input: Omit<AlertRule, 'id' | 'created_at' | 'enabled'>) => Promise<void>;
  deleteAlertRule: (ruleId: string) => Promise<void>;
  markAllAlertsRead: () => Promise<void>;
}

const TablezContext = createContext<TablezContextValue | null>(null);

export const TablezProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [players, setPlayers] = useState<EnrichedPlayer[]>([]);
  const [shortlists, setShortlists] = useState<Shortlist[]>([]);
  const [shortlistItems, setShortlistItems] = useState<ShortlistItem[]>([]);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [comparePlayer1Id, setComparePlayer1Id] = useState('p-kpl-01');
  const [comparePlayer2Id, setComparePlayer2Id] = useState('p-bcpl-01');

  useEffect(() => {
    let active = true;
    tablezRepository.initializeAndLoad().then((snap) => {
      if (!active) return;
      setProfile(snap.profile);
      setLeagues(snap.leagues);
      setClubs(snap.clubs);
      setPlayers(snap.players);
      setShortlists(snap.shortlists);
      setShortlistItems(snap.shortlistItems);
      setAlertRules(snap.alertRules);
      setAlerts(snap.alerts);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const saveProfile = async (next: Profile) => {
    await tablezRepository.saveProfile(next);
    setProfile(next);
  };

  const createShortlist = async (name: string): Promise<string> => {
    const id = `sl-${Date.now()}`;
    const next = [...shortlists, { id, name, created_at: new Date().toISOString() }];
    setShortlists(next);
    await tablezRepository.saveShortlists(next);
    return id;
  };

  const deleteShortlist = async (shortlistId: string) => {
    const nextLists = shortlists.filter((s) => s.id !== shortlistId);
    const nextItems = shortlistItems.filter((i) => i.shortlist_id !== shortlistId);
    setShortlists(nextLists);
    setShortlistItems(nextItems);
    await Promise.all([
      tablezRepository.saveShortlists(nextLists),
      tablezRepository.saveShortlistItems(nextItems),
    ]);
  };

  const addPlayerToShortlist = async (shortlistId: string, playerId: string) => {
    if (shortlistItems.some((i) => i.shortlist_id === shortlistId && i.player_id === playerId)) {
      return;
    }
    const next = [
      ...shortlistItems,
      {
        id: `sli-${Date.now()}`,
        shortlist_id: shortlistId,
        player_id: playerId,
        added_at: new Date().toISOString(),
      },
    ];
    setShortlistItems(next);
    await tablezRepository.saveShortlistItems(next);
  };

  const toggleShortlistMembership = async (shortlistId: string, playerId: string) => {
    const existing = shortlistItems.find(
      (i) => i.shortlist_id === shortlistId && i.player_id === playerId
    );
    const next = existing
      ? shortlistItems.filter((i) => i.id !== existing.id)
      : [
          ...shortlistItems,
          {
            id: `sli-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            shortlist_id: shortlistId,
            player_id: playerId,
            added_at: new Date().toISOString(),
          },
        ];
    setShortlistItems(next);
    await tablezRepository.saveShortlistItems(next);
  };

  const removeShortlistItem = async (itemId: string) => {
    const next = shortlistItems.filter((i) => i.id !== itemId);
    setShortlistItems(next);
    await tablezRepository.saveShortlistItems(next);
  };

  const moveShortlistItem = async (itemId: string, targetShortlistId: string) => {
    const moving = shortlistItems.find((i) => i.id === itemId);
    if (!moving) return;
    const already = shortlistItems.some(
      (i) => i.shortlist_id === targetShortlistId && i.player_id === moving.player_id
    );
    const next = already
      ? shortlistItems.filter((i) => i.id !== itemId)
      : shortlistItems.map((i) =>
          i.id === itemId ? { ...i, shortlist_id: targetShortlistId } : i
        );
    setShortlistItems(next);
    await tablezRepository.saveShortlistItems(next);
  };

  const toggleAlertRule = async (ruleId: string) => {
    const nextRules = alertRules.map((r) =>
      r.id === ruleId ? { ...r, enabled: !r.enabled } : r
    );
    setAlertRules(nextRules);
    const updatedAlerts = await tablezRepository.saveAlertRules(nextRules, players, alerts);
    setAlerts(updatedAlerts);
  };

  const createAlertRule = async (input: Omit<AlertRule, 'id' | 'created_at' | 'enabled'>) => {
    const nextRules: AlertRule[] = [
      {
        ...input,
        id: `rule-${Date.now()}`,
        enabled: true,
        created_at: new Date().toISOString(),
      },
      ...alertRules,
    ];
    setAlertRules(nextRules);
    const updatedAlerts = await tablezRepository.saveAlertRules(nextRules, players, alerts);
    setAlerts(updatedAlerts);
  };

  const deleteAlertRule = async (ruleId: string) => {
    const nextRules = alertRules.filter((r) => r.id !== ruleId);
    setAlertRules(nextRules);
    const updatedAlerts = await tablezRepository.saveAlertRules(nextRules, players, alerts);
    setAlerts(updatedAlerts);
  };

  const markAllAlertsRead = async () => {
    const nextAlerts = alerts.map((a) => ({ ...a, read: true }));
    setAlerts(nextAlerts);
    await tablezRepository.saveAlerts(nextAlerts);
  };

  return (
    <TablezContext.Provider
      value={{
        ready,
        profile,
        leagues,
        clubs,
        players,
        shortlists,
        shortlistItems,
        alertRules,
        alerts,
        comparePlayer1Id,
        comparePlayer2Id,
        setComparePlayer1Id,
        setComparePlayer2Id,
        saveProfile,
        createShortlist,
        deleteShortlist,
        addPlayerToShortlist,
        toggleShortlistMembership,
        removeShortlistItem,
        moveShortlistItem,
        toggleAlertRule,
        createAlertRule,
        deleteAlertRule,
        markAllAlertsRead,
      }}
    >
      {children}
    </TablezContext.Provider>
  );
};

export function useTablez(): TablezContextValue {
  const ctx = useContext(TablezContext);
  if (!ctx) throw new Error('useTablez must be used inside TablezProvider');
  return ctx;
}
