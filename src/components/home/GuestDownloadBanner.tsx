import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

interface GuestDownloadBannerProps {
  onPressDownload: () => void;
  onDismiss: () => void;
}

export const GuestDownloadBanner: React.FC<GuestDownloadBannerProps> = ({
  onPressDownload,
  onDismiss,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        <View style={styles.iconWrap}>
          <Ionicons name="phone-portrait-outline" size={20} color={COLORS.accent} />
        </View>
        <View style={styles.copyCol}>
          <Text style={TYPOGRAPHY.cardTitle}>
            Tải ứng dụng để có trải nghiệm tốt hơn
          </Text>
          <Text style={TYPOGRAPHY.caption}>
            Khám phá ngay trên trình duyệt — không cần cài đặt hay đăng ký.
          </Text>
          <Pressable
            onPress={onPressDownload}
            accessibilityRole="button"
            accessibilityLabel="Tải ứng dụng ShowSpace"
            style={styles.ctaLink}
          >
            <Text style={[TYPOGRAPHY.caption, styles.ctaText]}>
              Tải app ShowSpace ›
            </Text>
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Ẩn thông báo tải ứng dụng"
        style={styles.closeBtn}
      >
        <Ionicons name="close" size={18} color={COLORS.textSecondary} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.warmCream,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.sm + 2,
  },
  iconWrap: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyCol: {
    flex: 1,
    gap: SPACING.xs,
  },
  ctaLink: {
    minHeight: SIZES.chip,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  ctaText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  closeBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
