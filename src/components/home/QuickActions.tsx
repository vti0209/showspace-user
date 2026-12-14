import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

interface QuickActionItem {
  id: 'qr' | 'near' | 'saved' | 'bookings';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  tint: string;
  bg: string;
}

const ACTIONS: QuickActionItem[] = [
  {
    id: 'qr',
    label: 'Quét mã QR',
    icon: 'qr-code-outline',
    tint: COLORS.primary,
    bg: COLORS.primarySoft,
  },
  {
    id: 'near',
    label: 'Gần tôi',
    icon: 'compass-outline',
    tint: COLORS.tealDeep,
    bg: COLORS.tealSoft,
  },
  {
    id: 'saved',
    label: 'Đã lưu',
    icon: 'heart-outline',
    tint: COLORS.accent,
    bg: COLORS.warmCream,
  },
  {
    id: 'bookings',
    label: 'Lịch hẹn',
    icon: 'calendar-outline',
    tint: COLORS.navySlate,
    bg: COLORS.surfaceSubtle,
  },
];

interface QuickActionsProps {
  onSelect: (id: QuickActionItem['id']) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ onSelect }) => {
  return (
    <View style={styles.row}>
      {ACTIONS.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => onSelect(item.id)}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        >
          <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
            <Ionicons name={item.icon} size={21} color={item.tint} />
          </View>
          <Text numberOfLines={1} style={[TYPOGRAPHY.caption, styles.label]}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  item: {
    flex: 1,
    minHeight: SIZES.iconButton,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 2,
    ...SHADOWS.cardStyle,
  },
  pressed: {
    opacity: 0.85,
  },
  iconBox: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
});
