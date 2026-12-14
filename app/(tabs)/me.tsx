import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AiConciergeTrigger } from '../../src/components/assistant';
import { Badge, Button, Card, EmptyState } from '../../src/components/ui';
import { useAppStore } from '../../src/store/useAppStore';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../src/theme';

export default function MeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAppStore((s) => s.user);
  const bookings = useAppStore((s) => s.bookings);
  const openAuthSheet = useAppStore((s) => s.openAuthSheet);
  const signOut = useAppStore((s) => s.signOut);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Math.max(insets.top, SPACING.md),
          paddingBottom: SPACING.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={[TYPOGRAPHY.heroDisplay, styles.headerTitle]}>
          Hồ sơ & Lịch hẹn
        </Text>
        <AiConciergeTrigger contextLabel="Hồ sơ & Lịch hẹn" />
      </View>

      {!user ? (
        <Card style={styles.profileCard}>
          <View style={styles.avatarRow}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person-outline" size={32} color={COLORS.primary} />
            </View>
            <View style={styles.profileInfo}>
              <Badge tone="neutral" iconName="eye-outline" label="CHẾ ĐỘ KHÁCH" />
              <Text style={TYPOGRAPHY.sectionTitle}>Đang xem với tư cách Khách</Text>
              <Text style={TYPOGRAPHY.caption}>
                Trải nghiệm 360° đầy đủ mà không cần đăng ký tài khoản.
              </Text>
            </View>
          </View>

          <View style={styles.benefitsBox}>
            <Text style={TYPOGRAPHY.cardTitle}>Tại sao nên tạo tài khoản ShowSpace?</Text>
            {[
              'Đặt lịch tư vấn riêng tại showroom chỉ với một chạm',
              'Theo dõi ngày giờ đã xác nhận và địa chỉ 14 showroom toàn quốc',
              'Đồng bộ danh sách xe đã lưu giữa trình duyệt và điện thoại',
            ].map((item) => (
              <View key={item} style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                <Text style={[TYPOGRAPHY.bodyText, styles.benefitText]}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.authBtns}>
            <Button
              label="Đăng ký"
              variant="primary"
              onPress={() => openAuthSheet()}
              style={styles.authBtn}
            />
            <Button
              label="Đăng nhập"
              variant="secondary"
              onPress={() => openAuthSheet()}
              style={styles.authBtn}
            />
          </View>
        </Card>
      ) : (
        <>
          <Card style={styles.profileCard}>
            <View style={styles.avatarRow}>
              <View style={[styles.avatarPlaceholder, styles.avatarMember]}>
                <Ionicons name="person" size={32} color={COLORS.onPrimary} />
              </View>
              <View style={styles.profileInfo}>
                <Badge
                  tone="verified"
                  iconName="shield-checkmark"
                  label={user.roleLabel.toUpperCase()}
                />
                <Text style={TYPOGRAPHY.sectionTitle}>{user.name}</Text>
                <Text style={TYPOGRAPHY.caption}>{user.emailOrPhone}</Text>
              </View>
            </View>

            <Button
              label="Đăng xuất"
              variant="secondary"
              iconName="log-out-outline"
              onPress={signOut}
              fullWidth
            />
          </Card>

          <View style={styles.section}>
            <Text style={TYPOGRAPHY.sectionTitle}>Lịch tư vấn của tôi</Text>
            {bookings.length === 0 ? (
              <EmptyState
                iconName="calendar-outline"
                title="Chưa có lịch tư vấn nào"
                description="Chọn bất kỳ mẫu xe nào ở góc 360° và nhấn Đặt lịch tư vấn để hẹn với đại lý gần nhất."
                ctaLabel="Khám phá xe ngay"
                onCtaPress={() => router.push('/(tabs)')}
              />
            ) : (
              <View style={styles.bookingsList}>
                {bookings.map((bk) => (
                  <Card key={bk.id} style={styles.bookingCard}>
                    <View style={styles.bookingTop}>
                      <Badge
                        tone="success"
                        iconName="checkmark-done-circle"
                        label={bk.status.toUpperCase()}
                      />
                      <Text style={[TYPOGRAPHY.caption, styles.slotText]}>
                        {bk.day} · {bk.time}
                      </Text>
                    </View>
                    <Text style={TYPOGRAPHY.cardTitle}>{bk.vehicleName}</Text>
                    <Text style={TYPOGRAPHY.caption}>{bk.showroomName}</Text>
                    <Button
                      label="Xem xe ở góc 360°"
                      variant="ghost"
                      compact
                      onPress={() => router.push(`/vehicle/${bk.vehicleId}`)}
                      style={styles.viewBtn}
                    />
                  </Card>
                ))}
              </View>
            )}
          </View>
        </>
      )}

      <Text style={[TYPOGRAPHY.caption, styles.footerNote]}>
        Khám phá ngay trên trình duyệt — Không cần cài đặt ứng dụng.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingHorizontal: SPACING.screenPadding,
    gap: SPACING.sectionGap,
  },
  profileCard: {
    gap: SPACING.md,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatarPlaceholder: {
    width: SIZES.avatarLg,
    height: SIZES.avatarLg,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMember: {
    backgroundColor: COLORS.primary,
  },
  profileInfo: {
    flex: 1,
    gap: SPACING.xs,
  },
  benefitsBox: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.button,
    padding: SPACING.md - 2,
    gap: SPACING.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  benefitText: {
    flex: 1,
  },
  authBtns: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  authBtn: {
    flex: 1,
  },
  section: {
    gap: SPACING.sm + 4,
  },
  bookingsList: {
    gap: SPACING.sm + 4,
  },
  bookingCard: {
    gap: SPACING.xs + 2,
  },
  bookingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slotText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  viewBtn: {
    alignSelf: 'flex-start',
    marginTop: SPACING.xs,
  },
  footerNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headerTitle: {
    flex: 1,
  },
});
