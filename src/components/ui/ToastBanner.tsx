import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../theme';

export const ToastBanner: React.FC = () => {
  const toast = useAppStore((s) => s.toast);
  const hideToast = useAppStore((s) => s.hideToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, 2600);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  if (!toast) return null;

  const iconName =
    toast.tone === 'success'
      ? 'checkmark-circle'
      : toast.tone === 'warning'
        ? 'alert-circle'
        : 'information-circle';

  const iconColor =
    toast.tone === 'success'
      ? COLORS.teal
      : toast.tone === 'warning'
        ? COLORS.accentLight
        : COLORS.teal;

  return (
    <View pointerEvents="box-none" style={styles.container}>
      <Pressable
        onPress={hideToast}
        accessibilityRole="alert"
        accessibilityLabel={toast.message}
        style={styles.pill}
      >
        <Ionicons name={iconName} size={18} color={iconColor} />
        <Text numberOfLines={2} style={[TYPOGRAPHY.caption, styles.text]}>
          {toast.message}
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: SPACING.xl + SPACING.lg,
    left: SPACING.md,
    right: SPACING.md,
    alignItems: 'center',
    zIndex: 999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.textPrimary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.glassDarkBorder,
    ...SHADOWS.hudStyle,
  },
  text: {
    color: COLORS.onPrimary,
  },
});
