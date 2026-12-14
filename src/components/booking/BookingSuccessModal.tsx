import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Button } from '../ui';

export const BookingSuccessModal: React.FC = () => {
  const router = useRouter();
  const booking = useAppStore((s) => s.lastCompletedBooking);
  const dismissBookingSuccess = useAppStore((s) => s.dismissBookingSuccess);

  if (!booking) return null;

  const handleBackToHome = () => {
    dismissBookingSuccess();
    router.replace('/(tabs)');
  };

  return (
    <Modal
      visible={Boolean(booking)}
      transparent
      animationType="fade"
      onRequestClose={handleBackToHome}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.checkCircle}>
            <Ionicons name="checkmark" size={40} color={COLORS.success} />
          </View>

          <Text style={[TYPOGRAPHY.sectionTitle, styles.title]}>
            ĐẶT LỊCH TƯ VẤN THÀNH CÔNG
          </Text>
          <Text style={[TYPOGRAPHY.bodyText, styles.subtitle]}>
            Chuyên viên đại lý đã giữ lịch tư vấn riêng cho bạn.
          </Text>

          <View style={styles.summaryBox}>
            <View style={styles.row}>
              <Text style={TYPOGRAPHY.caption}>Mẫu xe</Text>
              <Text style={TYPOGRAPHY.cardTitle}>{booking.vehicleName}</Text>
            </View>
            <View style={styles.row}>
              <Text style={TYPOGRAPHY.caption}>Showroom</Text>
              <Text style={TYPOGRAPHY.cardTitle}>{booking.showroomName}</Text>
            </View>
            <View style={styles.row}>
              <Text style={TYPOGRAPHY.caption}>Thời gian</Text>
              <Text style={[TYPOGRAPHY.cardTitle, styles.scheduleText]}>
                {booking.day} · {booking.time}
              </Text>
            </View>
          </View>

          <Button
            label="Về trang chủ"
            onPress={handleBackToHome}
            fullWidth
            iconName="home-outline"
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.backdropScrim,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.bottomSheet,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOWS.hudStyle,
  },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    color: COLORS.primary,
  },
  subtitle: {
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  summaryBox: {
    width: '100%',
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  row: {
    gap: 2,
  },
  scheduleText: {
    color: COLORS.primary,
  },
});
