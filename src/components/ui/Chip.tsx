import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { triggerLightHaptic } from '../../utils/haptics';

export type ChipVariant = 'default' | 'glassDark' | 'warm';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  variant?: ChipVariant;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  iconName,
  variant = 'default',
  style,
  accessibilityLabel,
}) => {
  const handlePress = () => {
    triggerLightHaptic();
    onPress();
  };

  const isDark = variant === 'glassDark';
  const isWarm = variant === 'warm';

  const textColor = selected
    ? isWarm
      ? COLORS.accent
      : COLORS.onPrimary
    : isDark
      ? COLORS.onPrimary
      : COLORS.textBody;

  const resolvedIcon =
    iconName ?? (selected ? 'checkmark-circle' : undefined);

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={SPACING.xs}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.base,
        isDark ? styles.glassDark : styles.defaultBg,
        selected && (isWarm ? styles.selectedWarm : isDark ? styles.selectedDark : styles.selectedPrimary),
        pressed && styles.pressed,
        style,
      ]}
    >
      {resolvedIcon && (
        <Ionicons name={resolvedIcon} size={15} color={textColor} />
      )}
      <Text
        numberOfLines={1}
        style={[
          TYPOGRAPHY.caption,
          styles.labelText,
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    height: SIZES.chip,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md - 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    borderWidth: SIZES.hairline,
  },
  defaultBg: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  glassDark: {
    backgroundColor: COLORS.glassDarkBg,
    borderColor: COLORS.glassDarkBorder,
  },
  selectedPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectedDark: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.teal,
  },
  selectedWarm: {
    backgroundColor: COLORS.warmCream,
    borderColor: COLORS.accent,
    borderWidth: SIZES.borderWidth,
  },
  pressed: {
    opacity: 0.85,
  },
  labelText: {
    fontWeight: '600',
  },
});
