import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BOOKING_DAYS, BOOKING_TIMES } from '../../data/banners';
import { getShowroomById } from '../../data/showrooms';
import { getVehicleById } from '../../data/vehicles';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { BookingDay, BookingTime } from '../../types/models';
import { formatVnd } from '../../utils/format';
import { triggerSuccessHaptic } from '../../utils/haptics';
import { BottomSheet, Button, Chip } from '../ui';

export const BookingBottomSheet: React.FC = () => {
  const vehicleId = useAppStore((s) => s.bookingSheetVehicleId);
  const showroomIdOverride = useAppStore((s) => s.bookingSheetShowroomId);
  const closeBookingSheet = useAppStore((s) => s.closeBookingSheet);
  const confirmBooking = useAppStore((s) => s.confirmBooking);

  const [day, setDay] = useState<BookingDay>('Hôm nay');
  const [time, setTime] = useState<BookingTime>('10:30');

  const vehicle = vehicleId ? getVehicleById(vehicleId) : undefined;
  const showroom = vehicle
    ? getShowroomById(showroomIdOverride ?? vehicle.showroomId)
    : undefined;

  if (!vehicle) return null;

  const handleConfirm = () => {
    triggerSuccessHaptic();
    confirmBooking(day, time);
  };

  return (
    <BottomSheet visible={Boolean(vehicle)} onClose={closeBookingSheet}>
      <View style={styles.container}>
        <Text style={TYPOGRAPHY.microTag}>ĐẶT LỊCH TƯ VẤN 1 CHẠM</Text>
        <Text style={TYPOGRAPHY.sectionTitle}>Đặt lịch tư vấn</Text>

        <View style={styles.summaryCard}>
          <Text style={TYPOGRAPHY.cardTitle}>{vehicle.name}</Text>
          <Text style={TYPOGRAPHY.caption}>
            {showroom ? `${showroom.name} (${showroom.city})` : 'Showroom ShowSpace'} ·{' '}
            {formatVnd(vehicle.priceVnd)}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={TYPOGRAPHY.cardTitle}>Chọn ngày</Text>
          <View style={styles.chipsRow}>
            {BOOKING_DAYS.map((d) => (
              <Chip
                key={d}
                label={d}
                variant="warm"
                selected={day === d}
                onPress={() => setDay(d)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={TYPOGRAPHY.cardTitle}>Chọn khung giờ</Text>
          <View style={styles.chipsRow}>
            {BOOKING_TIMES.map((t) => (
              <Chip
                key={t}
                label={t}
                variant="warm"
                selected={time === t}
                onPress={() => setTime(t)}
              />
            ))}
          </View>
        </View>

        <Button
          label="Xác nhận đặt lịch"
          onPress={handleConfirm}
          fullWidth
          iconName="checkmark-circle-outline"
          style={styles.confirmBtn}
        />
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  summaryCard: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.button,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    padding: SPACING.md - 4,
    gap: SPACING.xs,
  },
  section: {
    gap: SPACING.sm,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  confirmBtn: {
    marginTop: SPACING.xs,
  },
});
