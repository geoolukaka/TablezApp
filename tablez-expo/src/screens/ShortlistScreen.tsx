import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { useTablez } from '../context/TablezContext';
import { formatRating } from '../core/ratingEngine';
import { EnrichedPlayer, ShortlistItem } from '../core/types';
import { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/colors';

export const ShortlistScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    players,
    shortlists,
    shortlistItems,
    createShortlist,
    deleteShortlist,
    addPlayerToShortlist,
    removeShortlistItem,
    moveShortlistItem,
  } = useTablez();

  const [selectedListId, setSelectedListId] = useState(shortlists[0]?.id ?? '');
  const [newListOpen, setNewListOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState('');
  const [movingItem, setMovingItem] = useState<{ item: ShortlistItem; name: string } | null>(null);

  const activeList = useMemo(
    () => shortlists.find((s) => s.id === selectedListId) ?? shortlists[0] ?? null,
    [shortlists, selectedListId]
  );

  const playerMap = useMemo(() => new Map(players.map((p) => [p.player.id, p])), [players]);

  const countMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const item of shortlistItems) {
      m.set(item.shortlist_id, (m.get(item.shortlist_id) ?? 0) + 1);
    }
    return m;
  }, [shortlistItems]);

  const activeEntries = useMemo(() => {
    if (!activeList) return [];
    return shortlistItems
      .filter((i) => i.shortlist_id === activeList.id)
      .map((item) => ({ item, enriched: playerMap.get(item.player_id) }))
      .filter((e): e is { item: ShortlistItem; enriched: EnrichedPlayer } => Boolean(e.enriched));
  }, [activeList, shortlistItems, playerMap]);

  const existingIds = useMemo(
    () => new Set(activeEntries.map((e) => e.enriched.player.id)),
    [activeEntries]
  );

  const addCandidates = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    return players.filter((p) => {
      if (existingIds.has(p.player.id)) return false;
      if (!q) return true;
      return `${p.player.name} ${p.league.name} ${p.player.position}`.toLowerCase().includes(q);
    });
  }, [players, existingIds, addQuery]);

  const handleCreate = async () => {
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const id = await createShortlist(trimmed);
    setSelectedListId(id);
    setNewListName('');
    setNewListOpen(false);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScreenHeader
        title="Shortlists"
        subtitle={`${shortlists.length} ${shortlists.length === 1 ? 'list' : 'lists'} saved offline`}
        rightActionLabel="+ New list"
        onRightAction={() => setNewListOpen(true)}
        rightActionAccessibilityLabel="Create new shortlist"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsRow}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        {shortlists.map((list) => {
          const active = activeList?.id === list.id;
          const count = countMap.get(list.id) ?? 0;
          return (
            <TouchableOpacity
              key={list.id}
              onPress={() => setSelectedListId(list.id)}
              accessibilityRole="button"
              accessibilityLabel={`Select ${list.name} with ${count} players`}
              style={[styles.tabChip, active && styles.tabChipActive]}
            >
              <Text style={[styles.tabChipText, active && styles.tabChipTextActive]}>
                {list.name} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {activeList ? (
        <View style={styles.toolbar}>
          <TouchableOpacity
            onPress={() => {
              setAddQuery('');
              setAddOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={`Add player to ${activeList.name}`}
            style={styles.addPlayerBtn}
          >
            <Text style={styles.addPlayerText}>+ Add player</Text>
          </TouchableOpacity>

          {shortlists.length > 1 ? (
            <TouchableOpacity
              onPress={() => {
                deleteShortlist(activeList.id);
                const rem = shortlists.filter((s) => s.id !== activeList.id);
                setSelectedListId(rem[0]?.id ?? '');
              }}
              accessibilityRole="button"
              accessibilityLabel={`Delete shortlist ${activeList.name}`}
              style={styles.deleteListBtn}
            >
              <Text style={styles.deleteListText}>Delete list</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={activeEntries}
        keyExtractor={(entry) => entry.item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>This shortlist is empty.</Text>
            <Text style={styles.emptySub}>Tap &ldquo;+ Add player&rdquo; above to add players.</Text>
          </View>
        }
        renderItem={({ item: { item, enriched } }) => (
          <View style={styles.playerCard}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('PlayerProfile', { playerId: enriched.player.id })
              }
              accessibilityRole="button"
              accessibilityLabel={`Open profile for ${enriched.player.name}`}
              style={styles.cardRow}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{enriched.initials}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.playerName} numberOfLines={1}>
                  {enriched.player.name}
                </Text>
                <Text style={styles.playerMeta} numberOfLines={1}>
                  {enriched.player.position} · {enriched.league.name} · Age {enriched.age}
                </Text>
              </View>
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>{formatRating(enriched.adjustedRating)}</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.cardActions}>
              {shortlists.length > 1 ? (
                <TouchableOpacity
                  onPress={() => setMovingItem({ item, name: enriched.player.name })}
                  accessibilityRole="button"
                  accessibilityLabel={`Move ${enriched.player.name} to another shortlist`}
                  style={styles.actionBtn}
                >
                  <Text style={styles.moveText}>Move</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={() => removeShortlistItem(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${enriched.player.name}`}
                style={styles.actionBtn}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* New List Modal */}
      <Modal
        visible={newListOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setNewListOpen(false)}
      >
        <View style={styles.centerBackdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>New shortlist</Text>
            <TextInput
              value={newListName}
              onChangeText={setNewListName}
              placeholder="e.g. Fast wingers under 23"
              placeholderTextColor="rgba(169,182,200,0.6)"
              accessibilityLabel="Shortlist name"
              style={styles.dialogInput}
              autoFocus
            />
            <View style={styles.dialogBtns}>
              <TouchableOpacity
                onPress={() => setNewListOpen(false)}
                accessibilityRole="button"
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreate}
                accessibilityRole="button"
                style={styles.saveBtn}
              >
                <Text style={styles.saveText}>Create list</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Player Modal */}
      <Modal
        visible={addOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setAddOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.dialogTitle} numberOfLines={1}>
                Add to {activeList?.name}
              </Text>
              <TouchableOpacity
                onPress={() => setAddOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close add player modal"
                style={styles.closeBtn}
              >
                <X size={20} color={COLORS.textSoft} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={addQuery}
              onChangeText={setAddQuery}
              placeholder="Search player..."
              placeholderTextColor="rgba(169,182,200,0.6)"
              accessibilityLabel="Search player to add"
              style={styles.dialogInput}
            />
            <FlatList
              data={addCandidates}
              keyExtractor={(p) => p.player.id}
              contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    if (activeList) addPlayerToShortlist(activeList.id, item.player.id);
                    setAddOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${item.player.name}`}
                  style={styles.candidateRow}
                >
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.playerName} numberOfLines={1}>
                      {item.player.name}
                    </Text>
                    <Text style={styles.playerMeta} numberOfLines={1}>
                      {item.player.position} · {item.league.name} · Age {item.age}
                    </Text>
                  </View>
                  <Text style={styles.ratingText}>{formatRating(item.adjustedRating)}/10</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Move Modal */}
      <Modal
        visible={movingItem !== null}
        animationType="fade"
        transparent
        onRequestClose={() => setMovingItem(null)}
      >
        <View style={styles.centerBackdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Move {movingItem?.name}</Text>
            <View style={{ gap: 8, marginTop: 12 }}>
              {shortlists
                .filter((s) => s.id !== activeList?.id)
                .map((target) => (
                  <TouchableOpacity
                    key={target.id}
                    onPress={() => {
                      if (movingItem) moveShortlistItem(movingItem.item.id, target.id);
                      setMovingItem(null);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Move to ${target.name}`}
                    style={styles.moveTargetRow}
                  >
                    <Text style={styles.moveTargetText}>{target.name}</Text>
                  </TouchableOpacity>
                ))}
            </View>
            <TouchableOpacity
              onPress={() => setMovingItem(null)}
              accessibilityRole="button"
              style={[styles.cancelBtn, { marginTop: 12, flex: 0 }]}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  tabsRow: { maxHeight: 54, marginBottom: 8 },
  tabChip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  tabChipActive: { borderColor: COLORS.green, backgroundColor: 'rgba(61,219,160,0.12)' },
  tabChipText: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.textSoft },
  tabChipTextActive: { color: COLORS.green },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  addPlayerBtn: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  addPlayerText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.green },
  deleteListBtn: { minHeight: 48, paddingHorizontal: 10, justifyContent: 'center' },
  deleteListText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textSoft },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  playerCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.bold, fontSize: 12, color: COLORS.textMain },
  playerName: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.textMain },
  playerMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 2 },
  ratingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(61,219,160,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(61,219,160,0.35)',
  },
  ratingText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.green,
    fontVariant: ['tabular-nums'],
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionBtn: { minHeight: 40, paddingHorizontal: 6, justifyContent: 'center' },
  moveText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.blue },
  removeText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.danger },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textMain },
  emptySub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 4 },
  centerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 16,
  },
  dialog: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
  },
  dialogTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.textMain, marginBottom: 10 },
  dialogInput: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMain,
    marginBottom: 12,
  },
  dialogBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textSoft },
  saveBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.background },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    height: '80%',
    padding: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  closeBtn: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  candidateRow: {
    minHeight: 56,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  moveTargetRow: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  moveTargetText: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textMain },
});
