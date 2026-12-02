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
import { formatRating, formatStat, STAT_PER90_LABELS } from '../core/ratingEngine';
import { StatKey } from '../core/types';
import { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/colors';

const STATS: StatKey[] = ['goals', 'shots', 'touches_in_box', 'key_passes'];

export const CompareScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    players,
    comparePlayer1Id,
    comparePlayer2Id,
    setComparePlayer1Id,
    setComparePlayer2Id,
  } = useTablez();

  const [swapSlot, setSwapSlot] = useState<1 | 2 | null>(null);
  const [query, setQuery] = useState('');

  const player1 = useMemo(
    () => players.find((p) => p.player.id === comparePlayer1Id) ?? players[0],
    [players, comparePlayer1Id]
  );
  const player2 = useMemo(
    () => players.find((p) => p.player.id === comparePlayer2Id) ?? players[1] ?? players[0],
    [players, comparePlayer2Id]
  );

  const pickerList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) =>
      `${p.player.name} ${p.league.name} ${p.player.position}`.toLowerCase().includes(q)
    );
  }, [players, query]);

  if (!player1 || !player2) return null;

  const firstName = (n: string) => n.split(' ')[0];

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScreenHeader
        title="Compare"
        subtitle="Values are scaled for league strength."
        rightActionLabel="Method"
        onRightAction={() => navigation.navigate('Method')}
        rightActionAccessibilityLabel="Open Method explanation"
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Two Side-by-Side Player Cards */}
        <View style={styles.pairRow}>
          <View style={[styles.playerCard, { borderColor: COLORS.green }]}>
            <View style={styles.cardTop}>
              <View style={[styles.avatar, { borderColor: COLORS.green }]}>
                <Text style={[styles.avatarText, { color: COLORS.green }]}>
                  {player1.initials}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setQuery('');
                  setSwapSlot(1);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Swap player 1 (${player1.player.name})`}
                style={styles.swapBtn}
              >
                <Text style={styles.swapText}>Swap</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('PlayerProfile', { playerId: player1.player.id })}
              accessibilityRole="button"
              accessibilityLabel={`Open profile for ${player1.player.name}`}
            >
              <Text style={styles.playerName} numberOfLines={1}>
                {player1.player.name}
              </Text>
              <Text style={styles.playerMeta} numberOfLines={1}>
                {player1.player.position} · Age {player1.age}
              </Text>
              <Text style={styles.playerMeta} numberOfLines={1}>
                {player1.league.name}
              </Text>
            </TouchableOpacity>
            <View style={styles.ratingRow}>
              <Text style={[styles.ratingNum, { color: COLORS.green }]}>
                {formatRating(player1.adjustedRating)}
              </Text>
              <Text style={styles.ratingDen}>/ 10</Text>
            </View>
          </View>

          <View style={[styles.playerCard, { borderColor: COLORS.blue }]}>
            <View style={styles.cardTop}>
              <View style={[styles.avatar, { borderColor: COLORS.blue }]}>
                <Text style={[styles.avatarText, { color: COLORS.blue }]}>
                  {player2.initials}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setQuery('');
                  setSwapSlot(2);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Swap player 2 (${player2.player.name})`}
                style={styles.swapBtn}
              >
                <Text style={styles.swapText}>Swap</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('PlayerProfile', { playerId: player2.player.id })}
              accessibilityRole="button"
              accessibilityLabel={`Open profile for ${player2.player.name}`}
            >
              <Text style={styles.playerName} numberOfLines={1}>
                {player2.player.name}
              </Text>
              <Text style={styles.playerMeta} numberOfLines={1}>
                {player2.player.position} · Age {player2.age}
              </Text>
              <Text style={styles.playerMeta} numberOfLines={1}>
                {player2.league.name}
              </Text>
            </TouchableOpacity>
            <View style={styles.ratingRow}>
              <Text style={[styles.ratingNum, { color: COLORS.blue }]}>
                {formatRating(player2.adjustedRating)}
              </Text>
              <Text style={styles.ratingDen}>/ 10</Text>
            </View>
          </View>
        </View>

        {/* League Strength Adjustment Card */}
        <View style={styles.barsCard}>
          <Text style={styles.sectionTitle}>League strength adjustment</Text>

          <View style={styles.factorRow}>
            <View style={styles.factorBox}>
              <Text style={[styles.factorName, { color: COLORS.green }]} numberOfLines={1}>
                {firstName(player1.player.name)}
              </Text>
              <Text style={styles.factorValue}>
                Strength factor: {player1.league.strength_factor.toFixed(2)}
              </Text>
            </View>
            <View style={styles.factorBox}>
              <Text style={[styles.factorName, { color: COLORS.blue }]} numberOfLines={1}>
                {firstName(player2.player.name)}
              </Text>
              <Text style={styles.factorValue}>
                Strength factor: {player2.league.strength_factor.toFixed(2)}
              </Text>
            </View>
          </View>

          {STATS.map((statKey) => {
            const v1 = player1.adjustedPer90[statKey];
            const v2 = player2.adjustedPer90[statKey];
            const max = Math.max(v1, v2, 0.1);
            const w1 = `${Math.max(6, Math.round((v1 / max) * 100))}%` as const;
            const w2 = `${Math.max(6, Math.round((v2 / max) * 100))}%` as const;

            return (
              <View key={statKey} style={styles.statBlock}>
                <Text style={styles.statTitle}>
                  {STAT_PER90_LABELS[statKey]} (adjusted)
                </Text>

                <View style={styles.barRow}>
                  <Text style={styles.barName} numberOfLines={1}>
                    {firstName(player1.player.name)}
                  </Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: w1, backgroundColor: COLORS.green }]} />
                  </View>
                  <Text style={[styles.barVal, { color: COLORS.green }]}>{formatStat(v1)}</Text>
                </View>

                <View style={styles.barRow}>
                  <Text style={styles.barName} numberOfLines={1}>
                    {firstName(player2.player.name)}
                  </Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: w2, backgroundColor: COLORS.blue }]} />
                  </View>
                  <Text style={[styles.barVal, { color: COLORS.blue }]}>{formatStat(v2)}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Swap Modal */}
      <Modal
        visible={swapSlot !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSwapSlot(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Player {swapSlot}</Text>
              <TouchableOpacity
                onPress={() => setSwapSlot(null)}
                accessibilityRole="button"
                accessibilityLabel="Close player picker"
                style={styles.closeBtn}
              >
                <X size={20} color={COLORS.textSoft} />
              </TouchableOpacity>
            </View>

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Filter players..."
              placeholderTextColor="rgba(169,182,200,0.6)"
              accessibilityLabel="Filter players to compare"
              style={styles.modalInput}
            />

            <FlatList
              data={pickerList}
              keyExtractor={(item) => item.player.id}
              contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    if (swapSlot === 1) setComparePlayer1Id(item.player.id);
                    else setComparePlayer2Id(item.player.id);
                    setSwapSlot(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${item.player.name}`}
                  style={styles.pickerRow}
                >
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.pickerName} numberOfLines={1}>
                      {item.player.name}
                    </Text>
                    <Text style={styles.pickerMeta} numberOfLines={1}>
                      {item.player.position} · {item.league.name} · Age {item.age}
                    </Text>
                  </View>
                  <Text style={styles.pickerRating}>{formatRating(item.adjustedRating)}/10</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: 16, gap: 14, paddingBottom: 28 },
  pairRow: { flexDirection: 'row', gap: 10 },
  playerCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.bold, fontSize: 12 },
  swapBtn: {
    minHeight: 40,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  swapText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textMain },
  playerName: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.textMain },
  playerMeta: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.textSoft, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  ratingNum: { fontFamily: FONTS.bold, fontSize: 22, fontVariant: ['tabular-nums'] },
  ratingDen: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft },
  barsCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    gap: 14,
  },
  sectionTitle: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.textMain },
  factorRow: { flexDirection: 'row', gap: 10 },
  factorBox: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 10,
  },
  factorName: { fontFamily: FONTS.semibold, fontSize: 12 },
  factorValue: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textSoft,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  statBlock: { gap: 6 },
  statTitle: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.textMain },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barName: { width: 58, fontFamily: FONTS.regular, fontSize: 11, color: COLORS.textSoft },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 5 },
  barVal: {
    width: 40,
    textAlign: 'right',
    fontFamily: FONTS.semibold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    height: '80%',
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.textMain },
  closeBtn: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  modalInput: {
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
  pickerRow: {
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
  pickerName: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.textMain },
  pickerMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 2 },
  pickerRating: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.green,
    fontVariant: ['tabular-nums'],
  },
});
