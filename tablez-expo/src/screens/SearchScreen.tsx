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
import { Search, SlidersHorizontal, X } from 'lucide-react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { useTablez } from '../context/TablezContext';
import { formatRating } from '../core/ratingEngine';
import { PositionCode, SearchFilters } from '../core/types';
import { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/colors';

const POSITIONS: (PositionCode | 'all')[] = ['all', 'FWD', 'MID', 'DEF', 'GK'];

export const SearchScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { players, leagues, profile } = useTablez();
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    leagueId: 'all',
    country: 'all',
    position: 'all',
    minAge: null,
    maxAge: null,
    minRating: null,
  });

  const countries = useMemo(() => Array.from(new Set(leagues.map((l) => l.country))).sort(), [leagues]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (filters.leagueId !== 'all') c++;
    if (filters.country !== 'all') c++;
    if (filters.position !== 'all') c++;
    if (filters.minAge !== null) c++;
    if (filters.maxAge !== null) c++;
    if (filters.minRating !== null) c++;
    return c;
  }, [filters]);

  const filtered = useMemo(() => {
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

  const roleText = profile ? `${profile.name} (${profile.role})` : 'Offline pilot';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScreenHeader
        title="Search players"
        subtitle={roleText}
        rightActionLabel="Method"
        onRightAction={() => navigation.navigate('Method')}
        rightActionAccessibilityLabel="Open Method explanation"
      />

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <Search size={18} color={COLORS.textSoft} />
          <TextInput
            value={filters.query}
            onChangeText={(query) => setFilters((prev) => ({ ...prev, query }))}
            placeholder="Name, club, or league..."
            placeholderTextColor="rgba(169, 182, 200, 0.65)"
            accessibilityLabel="Search players by name, club, or league"
            style={styles.searchInput}
          />
        </View>
        <TouchableOpacity
          onPress={() => setFilterModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open player filters"
          style={[
            styles.filterButton,
            activeFilterCount > 0 && styles.filterButtonActive,
          ]}
        >
          <SlidersHorizontal
            size={18}
            color={activeFilterCount > 0 ? COLORS.green : COLORS.textMain}
          />
          {activeFilterCount > 0 ? (
            <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
          ) : null}
        </TouchableOpacity>
      </View>

      <Text style={styles.countLabel}>
        Showing {filtered.length} of {players.length} players
      </Text>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.player.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No players match those filters.</Text>
            <TouchableOpacity
              onPress={() =>
                setFilters({
                  query: '',
                  leagueId: 'all',
                  country: 'all',
                  position: 'all',
                  minAge: null,
                  maxAge: null,
                  minRating: null,
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Reset search and filters"
              style={styles.resetButton}
            >
              <Text style={styles.resetButtonText}>Reset filters</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('PlayerProfile', { playerId: item.player.id })}
            accessibilityRole="button"
            accessibilityLabel={`Open profile for ${item.player.name}, rating ${formatRating(item.adjustedRating)} out of 10`}
            style={styles.playerCard}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.initials}</Text>
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.playerName} numberOfLines={1}>
                {item.player.name}
              </Text>
              <Text style={styles.playerMeta} numberOfLines={1}>
                {item.player.position} · {item.league.name}
              </Text>
              <Text style={styles.playerMeta} numberOfLines={1}>
                Age {item.age} · {item.club.name}
              </Text>
            </View>
            <View style={styles.ratingBox}>
              <Text style={styles.ratingText}>{formatRating(item.adjustedRating)}/10</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Filters Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter players</Text>
              <TouchableOpacity
                onPress={() => setFilterModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close filters"
                style={styles.closeBtn}
              >
                <X size={20} color={COLORS.textSoft} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} contentContainerStyle={{ gap: 16 }}>
              <View>
                <Text style={styles.filterLabel}>League</Text>
                <View style={styles.optionColumn}>
                  <TouchableOpacity
                    onPress={() => setFilters((p) => ({ ...p, leagueId: 'all' }))}
                    accessibilityRole="button"
                    style={[
                      styles.chipRow,
                      filters.leagueId === 'all' && styles.chipRowActive,
                    ]}
                  >
                    <Text style={styles.chipRowText}>All leagues</Text>
                  </TouchableOpacity>
                  {leagues.map((l) => (
                    <TouchableOpacity
                      key={l.id}
                      onPress={() => setFilters((p) => ({ ...p, leagueId: l.id }))}
                      accessibilityRole="button"
                      style={[
                        styles.chipRow,
                        filters.leagueId === l.id && styles.chipRowActive,
                      ]}
                    >
                      <Text style={styles.chipRowText}>{l.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.filterLabel}>Country</Text>
                <View style={styles.wrapRow}>
                  {['all', ...countries].map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setFilters((p) => ({ ...p, country: c }))}
                      accessibilityRole="button"
                      style={[styles.chip, filters.country === c && styles.chipActive]}
                    >
                      <Text style={styles.chipText}>{c === 'all' ? 'All' : c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <Text style={styles.filterLabel}>Position</Text>
                <View style={styles.wrapRow}>
                  {POSITIONS.map((pos) => (
                    <TouchableOpacity
                      key={pos}
                      onPress={() => setFilters((p) => ({ ...p, position: pos }))}
                      accessibilityRole="button"
                      style={[styles.chip, filters.position === pos && styles.chipActive]}
                    >
                      <Text style={styles.chipText}>{pos === 'all' ? 'All' : pos}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.ageRow}>
                <View style={styles.ageCol}>
                  <Text style={styles.filterLabel}>Min age</Text>
                  <TextInput
                    keyboardType="number-pad"
                    value={filters.minAge !== null ? String(filters.minAge) : ''}
                    onChangeText={(v) =>
                      setFilters((p) => ({ ...p, minAge: v ? Number(v) || null : null }))
                    }
                    placeholder="16"
                    placeholderTextColor="rgba(169,182,200,0.55)"
                    accessibilityLabel="Minimum age"
                    style={styles.smallInput}
                  />
                </View>
                <View style={styles.ageCol}>
                  <Text style={styles.filterLabel}>Max age</Text>
                  <TextInput
                    keyboardType="number-pad"
                    value={filters.maxAge !== null ? String(filters.maxAge) : ''}
                    onChangeText={(v) =>
                      setFilters((p) => ({ ...p, maxAge: v ? Number(v) || null : null }))
                    }
                    placeholder="35"
                    placeholderTextColor="rgba(169,182,200,0.55)"
                    accessibilityLabel="Maximum age"
                    style={styles.smallInput}
                  />
                </View>
              </View>

              <View>
                <Text style={styles.filterLabel}>Minimum adjusted rating</Text>
                <View style={styles.wrapRow}>
                  {[null, 4, 5, 6, 7].map((val) => (
                    <TouchableOpacity
                      key={String(val)}
                      onPress={() => setFilters((p) => ({ ...p, minRating: val }))}
                      accessibilityRole="button"
                      style={[styles.chip, filters.minRating === val && styles.chipActive]}
                    >
                      <Text style={styles.chipText}>
                        {val === null ? 'Any' : `${val}.0+`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                onPress={() =>
                  setFilters((p) => ({
                    ...p,
                    leagueId: 'all',
                    country: 'all',
                    position: 'all',
                    minAge: null,
                    maxAge: null,
                    minRating: null,
                  }))
                }
                accessibilityRole="button"
                accessibilityLabel="Reset filters"
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFilterModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Apply filters"
                style={styles.applyBtn}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInputWrap: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMain,
    minHeight: 48,
  },
  filterButton: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  filterButtonActive: {
    borderColor: COLORS.green,
    backgroundColor: 'rgba(61,219,160,0.12)',
  },
  filterBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.green,
  },
  countLabel: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSoft,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    fontVariant: ['tabular-nums'],
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  playerCard: {
    minHeight: 74,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.textMain },
  cardInfo: { flex: 1, minWidth: 0 },
  playerName: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.textMain },
  playerMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 2 },
  ratingBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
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
  emptyCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textMain },
  resetButton: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: COLORS.green,
    justifyContent: 'center',
    marginTop: 14,
  },
  resetButtonText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.background },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    maxHeight: '85%',
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.textMain },
  closeBtn: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  modalScroll: { marginBottom: 12 },
  filterLabel: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.textSoft, marginBottom: 8 },
  optionColumn: { gap: 8 },
  chipRow: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  chipRowActive: { borderColor: COLORS.green, backgroundColor: 'rgba(61,219,160,0.12)' },
  chipRowText: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.textMain },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  chipActive: { borderColor: COLORS.green, backgroundColor: 'rgba(61,219,160,0.12)' },
  chipText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.textMain },
  ageRow: { flexDirection: 'row', gap: 12 },
  ageCol: { flex: 1 },
  smallInput: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMain,
  },
  modalFooter: { flexDirection: 'row', gap: 10, paddingTop: 4 },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.textSoft },
  applyBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.background },
});
