import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2, X } from 'lucide-react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { useTablez } from '../context/TablezContext';
import { formatAlertMessage } from '../core/alertsEngine';
import { STAT_PER90_LABELS } from '../core/ratingEngine';
import { AlertOperator, StatKey } from '../core/types';
import { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/colors';

const STAT_KEYS: StatKey[] = ['goals', 'shots', 'touches_in_box', 'key_passes'];

export const AlertsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    alerts,
    alertRules,
    leagues,
    toggleAlertRule,
    createAlertRule,
    deleteAlertRule,
    markAllAlertsRead,
  } = useTablez();

  const [newOpen, setNewOpen] = useState(false);
  const [stat, setStat] = useState<StatKey>('goals');
  const [operator, setOperator] = useState<AlertOperator>('above');
  const [threshold, setThreshold] = useState('0.50');
  const [leagueId, setLeagueId] = useState<string>('all');
  const [error, setError] = useState('');

  const leagueMap = new Map(leagues.map((l) => [l.id, l.name]));
  const unreadCount = alerts.filter((a) => !a.read).length;

  const handleSaveRule = async () => {
    const val = Number(threshold);
    if (!Number.isFinite(val) || val < 0) {
      setError('Enter a valid threshold number (0 or higher).');
      return;
    }
    await createAlertRule({
      stat,
      operator,
      threshold: val,
      league_id: leagueId === 'all' ? null : leagueId,
    });
    setError('');
    setNewOpen(false);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScreenHeader
        title="Stat alerts"
        subtitle="Checked when the app opens"
        rightActionLabel="+ New rule"
        onRightAction={() => setNewOpen(true)}
        rightActionAccessibilityLabel="Create new alert rule"
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Triggered Alerts */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Triggered alerts ({alerts.length})</Text>
          {unreadCount > 0 ? (
            <TouchableOpacity
              onPress={markAllAlertsRead}
              accessibilityRole="button"
              accessibilityLabel="Mark all alerts read"
              style={styles.markBtn}
            >
              <Text style={styles.markText}>Mark all read</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {alerts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No active alerts triggered.</Text>
            <Text style={styles.emptySub}>
              Turn on a rule below or add a new threshold.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {alerts.map((alert) => (
              <TouchableOpacity
                key={alert.id}
                onPress={() =>
                  navigation.navigate('PlayerProfile', { playerId: alert.player_id })
                }
                accessibilityRole="button"
                accessibilityLabel={`${formatAlertMessage(alert)} Open player profile.`}
                style={[styles.alertCard, !alert.read && styles.alertCardUnread]}
              >
                <View style={styles.alertTop}>
                  <Text style={styles.alertActual}>
                    Actual: {alert.actual_value.toFixed(2)} per 90
                  </Text>
                  <Text style={styles.alertMeta}>
                    {alert.read ? 'Read' : 'New'} · {alert.league_name}
                  </Text>
                </View>
                <Text style={styles.alertBody}>{formatAlertMessage(alert)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Alert Rules */}
        <Text style={[styles.sectionTitle, { marginTop: 10 }]}>
          Your alert rules ({alertRules.length})
        </Text>

        <View style={{ gap: 10 }}>
          {alertRules.map((rule) => {
            const leagueLabel = rule.league_id
              ? leagueMap.get(rule.league_id) ?? 'Selected league'
              : 'All leagues';
            return (
              <View key={rule.id} style={styles.ruleCard}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.ruleTitle}>
                    {STAT_PER90_LABELS[rule.stat]} {rule.operator} {rule.threshold.toFixed(2)}
                  </Text>
                  <Text style={styles.ruleSub}>{leagueLabel}</Text>
                </View>

                <View style={styles.ruleActions}>
                  <Switch
                    value={rule.enabled}
                    onValueChange={() => toggleAlertRule(rule.id)}
                    trackColor={{ false: COLORS.background, true: COLORS.green }}
                    thumbColor={rule.enabled ? COLORS.background : COLORS.textSoft}
                    accessibilityLabel={`Toggle rule ${STAT_PER90_LABELS[rule.stat]} ${rule.operator} ${rule.threshold}`}
                  />
                  <TouchableOpacity
                    onPress={() => deleteAlertRule(rule.id)}
                    accessibilityRole="button"
                    accessibilityLabel="Delete alert rule"
                    style={styles.deleteBtn}
                  >
                    <Trash2 size={18} color={COLORS.textSoft} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* New Alert Rule Modal */}
      <Modal
        visible={newOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setNewOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New alert rule</Text>
              <TouchableOpacity
                onPress={() => setNewOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close modal"
                style={styles.closeBtn}
              >
                <X size={20} color={COLORS.textSoft} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 14 }}>
              <View>
                <Text style={styles.fieldLabel}>Statistic (per 90)</Text>
                <View style={styles.wrapRow}>
                  {STAT_KEYS.map((key) => (
                    <TouchableOpacity
                      key={key}
                      onPress={() => setStat(key)}
                      accessibilityRole="button"
                      style={[styles.chip, stat === key && styles.chipActive]}
                    >
                      <Text style={styles.chipText}>{STAT_PER90_LABELS[key]}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.rowGap}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Condition</Text>
                  <View style={styles.rowGap}>
                    {(['above', 'below'] as AlertOperator[]).map((op) => (
                      <TouchableOpacity
                        key={op}
                        onPress={() => setOperator(op)}
                        accessibilityRole="button"
                        style={[
                          styles.chip,
                          { flex: 1, alignItems: 'center' },
                          operator === op && styles.chipActive,
                        ]}
                      >
                        <Text style={styles.chipText}>
                          {op === 'above' ? 'Above' : 'Below'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={{ width: 110 }}>
                  <Text style={styles.fieldLabel}>Threshold</Text>
                  <TextInput
                    keyboardType="decimal-pad"
                    value={threshold}
                    onChangeText={(t) => {
                      setThreshold(t);
                      if (error) setError('');
                    }}
                    accessibilityLabel="Threshold number"
                    style={styles.input}
                  />
                </View>
              </View>

              <View>
                <Text style={styles.fieldLabel}>League (optional)</Text>
                <View style={{ gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => setLeagueId('all')}
                    accessibilityRole="button"
                    style={[styles.chipRow, leagueId === 'all' && styles.chipActive]}
                  >
                    <Text style={styles.chipText}>All leagues</Text>
                  </TouchableOpacity>
                  {leagues.map((l) => (
                    <TouchableOpacity
                      key={l.id}
                      onPress={() => setLeagueId(l.id)}
                      accessibilityRole="button"
                      style={[styles.chipRow, leagueId === l.id && styles.chipActive]}
                    >
                      <Text style={styles.chipText}>{l.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </ScrollView>

            <TouchableOpacity
              onPress={handleSaveRule}
              accessibilityRole="button"
              accessibilityLabel="Save rule"
              style={styles.saveBtn}
            >
              <Text style={styles.saveBtnText}>Save rule</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 28 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.textMain,
    fontVariant: ['tabular-nums'],
  },
  markBtn: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 6 },
  markText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.blue },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textMain },
  emptySub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 4 },
  alertCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  alertCardUnread: { borderColor: 'rgba(61, 219, 160, 0.55)' },
  alertTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  alertActual: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.green,
    fontVariant: ['tabular-nums'],
  },
  alertMeta: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.textSoft },
  alertBody: { fontFamily: FONTS.medium, fontSize: 14, color: COLORS.textMain, lineHeight: 20 },
  ruleCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ruleTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.textMain,
    fontVariant: ['tabular-nums'],
  },
  ruleSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 2 },
  ruleActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deleteBtn: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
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
    marginBottom: 10,
  },
  modalTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.textMain },
  closeBtn: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.textSoft, marginBottom: 8 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowGap: { flexDirection: 'row', gap: 8 },
  chip: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  chipRow: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  chipActive: { borderColor: COLORS.green, backgroundColor: 'rgba(61,219,160,0.12)' },
  chipText: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.textMain },
  input: {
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
  errorText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.danger },
  saveBtn: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  saveBtnText: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.background },
});
