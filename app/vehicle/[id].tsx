import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AiConciergeTrigger } from '../../src/components/assistant';
import { Badge, Button, Card, EmptyState, Heart } from '../../src/components/ui';
import { DimensionsScaleBlock } from '../../src/components/viewer/DimensionsScaleBlock';
import { EngineSoundToggle } from '../../src/components/viewer/EngineSoundToggle';
import {
  buildVehicleFrames,
  Viewer360,
} from '../../src/components/viewer/Viewer360';
import { getShowroomById } from '../../src/data/showrooms';
import { getVehicleById, VEHICLES } from '../../src/data/vehicles';
import { useAppStore } from '../../src/store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../src/theme';
import { formatDistanceKm, formatVnd } from '../../src/utils/format';

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const savedVehicleIds = useAppStore((s) => s.savedVehicleIds);
  const toggleSaveVehicle = useAppStore((s) => s.toggleSaveVehicle);
  const recordVehicleView = useAppStore((s) => s.recordVehicleView);
  const requestBooking = useAppStore((s) => s.requestBooking);

  const vehicle = useMemo(() => getVehicleById(id ?? '') ?? VEHICLES[0], [id]);
  const [livePriceVnd, setLivePriceVnd] = useState<number>(vehicle.priceVnd);

  useEffect(() => {
    setLivePriceVnd(vehicle.priceVnd);
  }, [vehicle.id, vehicle.priceVnd]);
  const showroom = useMemo(
    () => getShowroomById(vehicle.showroomId),
    [vehicle.showroomId]
  );
  const frames = useMemo(
    () => buildVehicleFrames(vehicle.framesCount),
    [vehicle.framesCount]
  );

  useEffect(() => {
    if (vehicle?.id) {
      recordVehicleView(vehicle.id);
    }
  }, [vehicle?.id, recordVehicleView]);

  if (!vehicle) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          iconName="car-sport-outline"
          title="Không tìm thấy xe"
          description="Quay lại Trang chủ để khám phá các mẫu xe 3D hiện có."
          ctaLabel="Về trang chủ"
          onCtaPress={() => router.replace('/(tabs)')}
        />
      </View>
    );
  }

  const isSaved = savedVehicleIds.includes(vehicle.id);

  const specItems = [
    { label: 'Động cơ / Pin', value: vehicle.specs.powertrain },
    { label: 'Công suất', value: vehicle.specs.powerOrOutput },
    { label: 'Tầm đi / Bình xăng', value: vehicle.specs.rangeOrTank },
    { label: 'Tốc độ tối đa', value: vehicle.specs.topSpeed },
    { label: 'Trọng lượng', value: `${vehicle.specs.weightKg} kg` },
    { label: 'Hộp số', value: vehicle.specs.transmission },
  ];

  return (
    <View style={styles.screen}>
      {/* Top Bar 56 */}
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top, height: SIZES.topAppBar + insets.top },
        ]}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          style={styles.iconBtn}
        >
          <Ionicons name="arrow-back" size={21} color={COLORS.textPrimary} />
        </Pressable>

        <Text numberOfLines={1} style={[TYPOGRAPHY.cardTitle, styles.topTitle]}>
          {vehicle.name}
        </Text>

        <View style={styles.topRightActions}>
          <AiConciergeTrigger variant="compact" contextLabel={vehicle.name} />
          <Heart
            saved={isSaved}
            onToggle={() => toggleSaveVehicle(vehicle.id)}
            vehicleName={vehicle.name}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: SIZES.primaryButton + SPACING.xl * 2 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.maxContainer}>
        {/* Showroom Context Banner */}
        {showroom && (
          <Pressable
            onPress={() =>
              router.push(`/showroom/${showroom.id}?highlight=${vehicle.id}` as never)
            }
            accessibilityRole="button"
            accessibilityLabel={`Quay lại không gian Showroom 3D ${showroom.name}`}
            style={styles.showroomBanner}
          >
            <Ionicons name="cube-outline" size={16} color={COLORS.primary} />
            <Text numberOfLines={1} style={[TYPOGRAPHY.caption, styles.showroomBannerText]}>
              Đang đặt tại sảnh: {showroom.name} ({showroom.city}) · Vào toàn cảnh Showroom 3D ›
            </Text>
          </Pressable>
        )}

        {/* Unified 3D Studio Vehicle Viewer */}
        <Viewer360
          vehicle={vehicle}
          frames={frames}
          adapter={{ type: 'real-photo-3d' }}
          onPriceChange={(nextPrice) => setLivePriceVnd(nextPrice)}
        />

        {/* Price & Summary */}
        <View style={styles.summaryBlock}>
          <View style={styles.badgesRow}>
            {vehicle.isElectric && (
              <Badge tone="ev" iconName="flash" label="XE ĐIỆN" />
            )}
            <Badge
              tone="neutral"
              iconName="pricetag-outline"
              label={vehicle.category.toUpperCase()}
            />
          </View>
          <Text style={TYPOGRAPHY.heroDisplay}>{vehicle.name}</Text>
          <Text style={[TYPOGRAPHY.price, styles.priceText]}>
            {formatVnd(livePriceVnd)}
          </Text>
          <Text style={TYPOGRAPHY.bodyText}>{vehicle.tagline}</Text>
        </View>

        {/* Ambient Engine Sound Toggle (muted by default) */}
        <EngineSoundToggle
          profile={vehicle.engineProfile}
          vehicleName={vehicle.name}
        />

        {/* 2-Column Spec Grid */}
        <Card style={styles.specsCard}>
          <Text style={TYPOGRAPHY.sectionTitle}>Thông số kỹ thuật chính</Text>
          <View style={styles.specsGrid}>
            {specItems.map((spec) => (
              <View key={spec.label} style={styles.specTile}>
                <Text style={TYPOGRAPHY.caption}>{spec.label}</Text>
                <Text style={[TYPOGRAPHY.cardTitle, styles.specValue]}>
                  {spec.value}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Expandable Real-World Dimensions with 1.7 m Scale Figure */}
        <DimensionsScaleBlock vehicle={vehicle} />

        {/* Key Features */}
        <Card style={styles.featuresCard}>
          <Text style={TYPOGRAPHY.sectionTitle}>Điểm nổi bật</Text>
          {vehicle.features.map((feat) => (
            <View key={feat} style={styles.featRow}>
              <Ionicons name="checkmark-circle" size={17} color={COLORS.success} />
              <Text style={[TYPOGRAPHY.bodyText, styles.featText]}>{feat}</Text>
            </View>
          ))}
        </Card>

        {/* Dealer Showroom Link */}
        {showroom && (
          <Card style={styles.dealerCard}>
            <View style={styles.dealerTop}>
              <View style={styles.dealerInfo}>
                <Text style={TYPOGRAPHY.microTag}>
                  CÓ SẴN TẠI {showroom.city.toUpperCase()}
                </Text>
                <Text style={TYPOGRAPHY.cardTitle}>{showroom.name}</Text>
                <Text style={TYPOGRAPHY.caption}>
                  {showroom.district}, {showroom.city} ·{' '}
                  {formatDistanceKm(showroom.distanceKm)} · ⭐{' '}
                  {showroom.rating.toFixed(1)}
                </Text>
              </View>
              <Button
                label="Vào Sảnh 3D"
                variant="secondary"
                compact
                onPress={() =>
                  router.push(`/showroom/${showroom.id}?highlight=${vehicle.id}` as never)
                }
              />
            </View>
          </Card>
        )}

        <Text style={[TYPOGRAPHY.caption, styles.footerNote]}>
          Dữ liệu mẫu · Khám phá ngay trên trình duyệt — Không cần cài đặt ứng dụng.
        </Text>
        </View>
      </ScrollView>

      {/* Sticky Consultation CTA Bar */}
      <View
        style={[
          styles.ctaBar,
          { paddingBottom: Math.max(insets.bottom, SPACING.md) },
        ]}
      >
        <View style={styles.ctaPriceCol}>
          <Text style={TYPOGRAPHY.caption}>Giá phiên bản đang chọn</Text>
          <Text style={TYPOGRAPHY.price}>{formatVnd(livePriceVnd)}</Text>
        </View>
        <Button
          label="Đặt lịch tư vấn"
          onPress={() => requestBooking(vehicle.id, showroom?.id)}
          iconName="calendar-outline"
          style={styles.ctaButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  topBar: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: SIZES.hairline,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  iconBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  content: {
    padding: SPACING.screenPadding,
    alignItems: 'center',
  },
  maxContainer: {
    width: '100%',
    maxWidth: 1080,
    gap: SPACING.md,
  },
  showroomBanner: {
    minHeight: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.warmCream,
    borderRadius: RADIUS.button,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    paddingHorizontal: SPACING.md - 4,
    paddingVertical: SPACING.xs + 2,
  },
  showroomBannerText: {
    flex: 1,
    color: COLORS.primary,
    fontWeight: '700',
  },
  summaryBlock: {
    gap: SPACING.xs + 2,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  priceText: {
    color: COLORS.primary,
  },
  specsCard: {
    gap: SPACING.sm + 2,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  specTile: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.buttonSmall,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.borderAlt,
    padding: SPACING.sm + 2,
    gap: 2,
  },
  specValue: {
    fontVariant: ['tabular-nums'],
  },
  featuresCard: {
    gap: SPACING.sm,
  },
  featRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  featText: {
    flex: 1,
  },
  dealerCard: {
    backgroundColor: COLORS.warmCream,
    borderColor: COLORS.creamSand,
  },
  dealerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  dealerInfo: {
    flex: 1,
    gap: 2,
  },
  footerNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
  ctaBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.surface,
    borderTopWidth: SIZES.hairline,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: SPACING.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    ...SHADOWS.ctaBarStyle,
  },
  ctaPriceCol: {
    gap: 2,
  },
  ctaButton: {
    flex: 1,
  },
});
