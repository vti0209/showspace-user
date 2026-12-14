import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { triggerLightHaptic } from '../../utils/haptics';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  iconName?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  compact?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  iconName,
  fullWidth = false,
  compact = false,
  style,
  accessibilityLabel,
}) => {
  const isDisabled = disabled || loading;

  const handlePress = () => {
    if (isDisabled) return;
    triggerLightHaptic();
    onPress();
  };

  const getTextColor = () => {
    if (isDisabled) return COLORS.disabledText;
    if (variant === 'secondary' || variant === 'ghost') return COLORS.primary;
    return COLORS.onPrimary;
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compactHeight : styles.regularHeight,
        fullWidth && styles.fullWidth,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'accent' && styles.accent,
        variant === 'ghost' && styles.ghost,
        pressed && !isDisabled && variant === 'primary' && styles.primaryPressed,
        pressed && !isDisabled && variant === 'secondary' && styles.secondaryPressed,
        pressed && !isDisabled && variant === 'accent' && styles.accentPressed,
        pressed && !isDisabled && variant === 'ghost' && styles.ghostPressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={getTextColor()} />
      ) : (
        <View style={styles.innerRow}>
          {iconName && (
            <Ionicons name={iconName} size={18} color={getTextColor()} />
          )}
          <Text
            numberOfLines={1}
            style={[TYPOGRAPHY.buttonLabel, { color: getTextColor() }]}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.button,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: SIZES.iconButton,
  },
  regularHeight: {
    minHeight: SIZES.primaryButton,
  },
  compactHeight: {
    minHeight: SIZES.iconButton,
    paddingHorizontal: SPACING.sm + SPACING.xs,
  },
  fullWidth: {
    width: '100%',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  primaryPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  secondary: {
    backgroundColor: COLORS.surface,
    borderWidth: SIZES.borderWidth,
    borderColor: COLORS.primary,
  },
  secondaryPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  accent: {
    backgroundColor: COLORS.accent,
  },
  accentPressed: {
    backgroundColor: COLORS.warning,
  },
  ghost: {
    backgroundColor: COLORS.transparent,
  },
  ghostPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  disabled: {
    backgroundColor: COLORS.disabledBg,
    borderColor: COLORS.disabledBg,
  },
});
