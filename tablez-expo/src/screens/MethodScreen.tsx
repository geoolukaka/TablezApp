import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { useTablez } from '../context/TablezContext';
import { COLORS, FONTS } from '../theme/colors';

export const MethodScreen: React.FC = () => {
  const navigation = useNavigation();
  const { leagues } = useTablez();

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

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.title}>How league adjustment works</Text>
          <Text style={styles.body}>
            Raw goal or pass totals can mislead when comparing players in different countries.
            Tablez puts players from every league onto one 0 to 10 scale in three plain steps.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Three calculation steps</Text>
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>1. Convert stats to per-90</Text>
            <Text style={styles.stepBody}>
              Every raw stat is divided by (minutes played / 90) so players with fewer minutes are
              not penalized.
            </Text>
          </View>
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>2. Rank within position and league</Text>
            <Text style={styles.stepBody}>
              Each player is compared against peers in the same position and same league across
              goals, shots, touches in box, and key passes.
            </Text>
          </View>
          <View style={styles.stepBox}>
            <Text style={styles.stepTitle}>3. Scale by league strength factor</Text>
            <Text style={styles.stepBody}>
              The positional rank is multiplied by the league strength factor (0.10 to 1.00) and
              converted to a 0 to 10 score.
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Data used in this pilot</Text>
          <Text style={styles.body}>
            60 fictional players across 3 fictional leagues (including one women&apos;s league),
            stored offline on your phone.
          </Text>
          <View style={styles.leagueTable}>
            {leagues.map((l, idx) => (
              <View
                key={l.id}
                style={[styles.leagueRow, idx > 0 && styles.leagueRowBorder]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.leagueName}>{l.name}</Text>
                  <Text style={styles.leagueMeta}>
                    {l.country} · {l.gender === 'women' ? "Women's league" : "Men's league"}
                  </Text>
                </View>
                <Text style={styles.leagueFactor}>Factor {l.strength_factor.toFixed(2)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Limits of this pilot</Text>
          <Text style={styles.body}>
            1. Placeholder formula stored in one isolated module so a fuller statistical model can
            replace it later.{'\n'}
            2. Defensive actions and team possession style are not yet weighted.{'\n'}
            3. All players, clubs, and stats are fictional sample data.
          </Text>
        </View>
      </ScrollView>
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
  sampleLabel: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textSoft },
  scrollContent: { padding: 16, gap: 14, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  title: { fontFamily: FONTS.bold, fontSize: 19, color: COLORS.textMain },
  sectionTitle: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.textMain },
  body: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 20, color: COLORS.textSoft },
  stepBox: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  stepTitle: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.green },
  stepBody: { fontFamily: FONTS.regular, fontSize: 12, lineHeight: 18, color: COLORS.textSoft },
  leagueTable: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
  },
  leagueRow: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  leagueRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  leagueName: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.textMain },
  leagueMeta: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.textSoft, marginTop: 2 },
  leagueFactor: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.blue,
    fontVariant: ['tabular-nums'],
  },
});
