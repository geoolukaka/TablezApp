import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS } from '../theme/colors';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  rightActionLabel?: string;
  onRightAction?: () => void;
  rightActionAccessibilityLabel?: string;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  rightActionLabel,
  onRightAction,
  rightActionAccessibilityLabel,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightRow}>
        {rightActionLabel && onRightAction ? (
          <TouchableOpacity
            onPress={onRightAction}
            accessibilityRole="button"
            accessibilityLabel={rightActionAccessibilityLabel ?? rightActionLabel}
            style={styles.actionButton}
          >
            <Text style={styles.actionText}>{rightActionLabel}</Text>
          </TouchableOpacity>
        ) : null}
        <Text style={styles.sampleLabel} accessibilityLabel="Sample data indicator">
          Sample data
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.textMain,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSoft,
    marginTop: 2,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    minHeight: 48,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  actionText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.blue,
  },
  sampleLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textSoft,
  },
});
