import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useTablez } from '../context/TablezContext';
import { formatRating, formatStat } from '../core/ratingEngine';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/colors';

export const PlayerProfileScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'PlayerProfile'>>();
  const {
    players,
    shortlists,
    shortlistItems,
    setComparePlayer1Id,
    comparePlayer2Id,
    toggleShortlistMembership,
  } = useTablez();

  const [pickerOpen, setPickerOpen] = useState(false);

  const player = players.find((p) => p.player.id === route.params.playerId);
  if (!player) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backBtn}
          >
            <ArrowLeft size={20} color={COLORS.textSoft} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.sampleLabel}>Sample data</Text>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Player not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const memberSet = new Set(
    shortlistItems.filter((i) => i.player_id === player.player.id).map((i) => i.shortlist_id)
  );

  const statGrid = [
    { label: 'Goals', adj: player.adjustedPer90.goals, raw: player.per90.goals },
    { label: 'Shots', adj: player.adjustedPer90.shots, raw: player.per90.shots },
    {
      label: 'Touches in box',
      adj: player.adjustedPer90.touches_in_box,
      raw: player.per90.touches_in_box,
    },
    { label: 'Key passes', adj: player.adjustedPer90.key_passes, raw: player.per90.key_passes },
  ];

  const handleCompare = () => {
    if (comparePlayer2Id !== player.player.id) {
      setComparePlayer1Id(player.player.id);
    }
    navigation.navigate('MainTabs', {
      screen: 'Compare',
    } as unknown as undefined);
    // Navigate to Compare tab cleanly
    (navigation as unknown as { navigate: (name: string, params?: { screen: keyof MainTabParamList }) => void }).navigate(
      'MainTabs',
      { screen: 'Compare' }
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color={COLORS.textSoft} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.topRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Method')}
            accessibilityRole="button"
            accessibilityLabel="Open Method explanation"
            style={styles.methodBtn}
          >
            <Text style={styles.methodText}>Method</Text>
          </TouchableOpacity>
          <Text style={styles.sampleLabel}>Sample data</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Player Header Card */}
        <View style={styles.card}>
          <View style={styles.headerRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{player.initials}</Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.name}>{player.player.name}</Text>
              <Text style={styles.meta}>
                {player.player.position} · Age {player.age} · {player.club.name}
              </Text>
              <Text style={styles.meta}>
                {player.league.name} ({player.league.country})
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <Text style={styles.minutesText}>
            {player.stats.minutes_played} mins played · Strength factor{' '}
            {player.league.strength_factor.toFixed(2)}
          </Text>
        </View>

        {/* Big League-adjusted rating */}
        <View style={[styles.card, styles.ratingCard]}>
          <Text style={styles.ratingTitle}>League-adjusted rating</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingBig}>{formatRating(player.adjustedRating)}</Text>
            <Text style={styles.ratingMax}>/ 10</Text>
          </View>
          <Text style={styles.ratingNote}>Stats scaled for league strength.</Text>
        </View>

        {/* 2x2 Per-90 Stat Grid */}
        <Text style={styles.sectionTitle}>Per-90 statistics</Text>
        <View style={styles.grid}>
          {statGrid.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{formatStat(stat.adj)}</Text>
              <Text style={styles.statSub}>Raw {formatStat(stat.raw)} / 90</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={handleCompare}
            accessibilityRole="button"
            accessibilityLabel={`Compare ${player.player.name} with another player`}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Compare</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${player.player.name} to shortlist`}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnText}>
              {memberSet.size > 0
                ? `In ${memberSet.size} shortlist${memberSet.size > 1 ? 's' : ''}`
                : 'Add to shortlist'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Shortlist Picker Modal */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Add to shortlist</Text>
            <Text style={styles.modalLead}>Select lists for {player.player.name}.</Text>

            <View style={{ gap: 8, marginVertical: 14 }}>
              {shortlists.map((list) => {
                const active = memberSet.has(list.id);
                return (
                  <TouchableOpacity
                    key={list.id}
                    onPress={() => toggleShortlistMembership(list.id, player.player.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${active ? 'Remove from' : 'Add to'} ${list.name}`}
                    style={[styles.listRow, active && styles.listRowActive]}
                  >
                    <Text style={styles.listRowText}>{list.name}</Text>
                    {active ? <Check size={18} color={COLORS.green} /> : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={() => setPickerOpen(false)}
              accessibilityRole="button"
              accessibilityLabel="Done"
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  backBtn: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textSoft },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  methodBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 6 },
  methodText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.blue },
  sampleLabel: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textSoft },
  scrollContent: { padding: 16, gap: 14, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
  },
  headerRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.green },
  headerInfo: { flex: 1, minWidth: 0 },
  name: { fontFamily: FONTS.bold, fontSize: 19, color: COLORS.textMain },
  meta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textSoft, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  minutesText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSoft,
    fontVariant: ['tabular-nums'],
  },
  ratingCard: { borderColor: 'rgba(61, 219, 160, 0.45)' },
  ratingTitle: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textSoft },
  ratingRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 6 },
  ratingBig: {
    fontFamily: FONTS.bold,
    fontSize: 38,
    color: COLORS.green,
    fontVariant: ['tabular-nums'],
  },
  ratingMax: { fontFamily: FONTS.medium, fontSize: 16, color: COLORS.textSoft },
  ratingNote: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 6 },
  sectionTitle: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.textMain },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
  },
  statLabel: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textSoft },
  statValue: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.textMain,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  statSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textSoft,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  actions: { gap: 10, marginTop: 4 },
  primaryBtn: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.background },
  secondaryBtn: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.textMain },
  notFound: { padding: 24, alignItems: 'center' },
  notFoundText: { fontFamily: FONTS.medium, fontSize: 15, color: COLORS.textMain },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.textMain },
  modalLead: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textSoft, marginTop: 4 },
  listRow: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listRowActive: { borderColor: COLORS.green, backgroundColor: 'rgba(61,219,160,0.1)' },
  listRowText: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textMain },
});
