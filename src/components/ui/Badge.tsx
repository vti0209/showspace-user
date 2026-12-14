import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

export type BadgeTone = 'verified' | 'hot' | 'ev' | 'neutral' | 'darkGlass' | 'success';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  iconName?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

const DEFAULT_ICON: Record<BadgeTone, keyof typeof Ionicons.glyphMap> = {
  verified: 'checkmark-circle',
  hot: 'flame',
  ev: 'flash',
  neutral: 'information-circle',
  darkGlass: 'cube',
  success: 'checkmark-done-circle',
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  tone = 'neutral',
  iconName,
  style,
}) => {
  const resolvedIcon = iconName ?? DEFAULT_ICON[tone];

  const palette = (() => {
    switch (tone) {
      case 'verified':
        return { bg: COLORS.warningSoft, fg: COLORS.warning, border: COLORS.creamSand };
      case 'hot':
        return { bg: COLORS.errorContainer, fg: COLORS.error, border: COLORS.errorContainer };
      case 'ev':
        return { bg: COLORS.tealSoft, fg: COLORS.tealDeep, border: COLORS.tealSoft };
      case 'success':
        return { bg: COLORS.successSoft, fg: COLORS.success, border: COLORS.successSoft };
      case 'darkGlass':
        return {
          bg: COLORS.glassDarkBg,
          fg: COLORS.onPrimary,
          border: COLORS.glassDarkBorder,
        };
      case 'neutral':
      default:
        return { bg: COLORS.surfaceSubtle, fg: COLORS.navySlate, border: COLORS.borderAlt };
    }
  })();

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
      accessibilityLabel={label}
    >
      <Ionicons name={resolvedIcon} size={12} color={palette.fg} />
      <Text numberOfLines={1} style={[TYPOGRAPHY.microTag, { color: palette.fg }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    borderWidth: SIZES.hairline,
  },
});
