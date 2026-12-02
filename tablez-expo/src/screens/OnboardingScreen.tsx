import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UserRole } from '../core/types';
import { useTablez } from '../context/TablezContext';
import { COLORS, FONTS } from '../theme/colors';

const ROLES: { value: UserRole; label: string; description: string }[] = [
  {
    value: 'agent',
    label: 'Agent',
    description: 'Track undervalued clients and prospects across smaller leagues.',
  },
  {
    value: 'academy',
    label: 'Academy',
    description: 'Compare youth and emerging talent on one fair scale.',
  },
  {
    value: 'club',
    label: 'Club',
    description: 'Build shortlists and spot players ready for a step up.',
  },
];

interface OnboardingScreenProps {
  onComplete?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const { profile, saveProfile } = useTablez();
  const [name, setName] = useState(profile?.name ?? '');
  const [role, setRole] = useState<UserRole>(profile?.role ?? 'agent');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name or organization.');
      return;
    }
    await saveProfile({
      name: trimmed,
      role,
      created_at: profile?.created_at ?? new Date().toISOString(),
    });
    onComplete?.();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <View style={styles.logoGroup}>
              <View style={styles.logoBox}>
                <Text style={styles.logoLetter}>T</Text>
              </View>
              <Text style={styles.brandName}>Tablez</Text>
            </View>
            <Text style={styles.sampleLabel}>Sample data</Text>
          </View>

          <Text style={styles.heading}>
            {profile ? 'Update local profile' : 'Set up your Tablez profile'}
          </Text>
          <Text style={styles.lead}>
            Offline scouting analytics for leagues that big data providers miss. Set up your local
            profile on this device.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>Your name or organization</Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (error) setError('');
              }}
              placeholder="e.g. Alex Mensah"
              placeholderTextColor="rgba(169, 182, 200, 0.55)"
              accessibilityLabel="Your name or organization"
              style={styles.input}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Text style={[styles.label, { marginTop: 18 }]}>Your role</Text>
            <View style={styles.roleList}>
              {ROLES.map((item) => {
                const selected = role === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => setRole(item.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Select role ${item.label}`}
                    style={[styles.roleCard, selected && styles.roleCardSelected]}
                  >
                    <View style={styles.roleTextWrap}>
                      <Text style={styles.roleLabel}>{item.label}</Text>
                      <Text style={styles.roleDesc}>{item.description}</Text>
                    </View>
                    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                      {selected ? <View style={styles.radioInner} /> : null}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={handleSubmit}
              accessibilityRole="button"
              accessibilityLabel={profile ? 'Save profile' : 'Start scouting'}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>
                {profile ? 'Save profile' : 'Start scouting'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footerNote}>
            Stored locally on your phone only. No server account or internet needed in this pilot.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 24, paddingBottom: 32 },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  logoGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.green },
  brandName: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.textMain },
  sampleLabel: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.textSoft },
  heading: { fontFamily: FONTS.bold, fontSize: 24, color: COLORS.textMain, marginBottom: 8 },
  lead: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSoft,
    marginBottom: 20,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
  },
  label: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.textMain, marginBottom: 8 },
  input: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMain,
  },
  errorText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.danger, marginTop: 6 },
  roleList: { gap: 10 },
  roleCard: {
    minHeight: 56,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  roleCardSelected: {
    borderColor: COLORS.green,
    backgroundColor: 'rgba(61, 219, 160, 0.08)',
  },
  roleTextWrap: { flex: 1 },
  roleLabel: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.textMain },
  roleDesc: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textSoft, marginTop: 2 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.textSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: { borderColor: COLORS.green },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.green },
  primaryButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  primaryButtonText: { fontFamily: FONTS.semibold, fontSize: 15, color: COLORS.background },
  footerNote: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSoft,
    textAlign: 'center',
    marginTop: 16,
  },
});
