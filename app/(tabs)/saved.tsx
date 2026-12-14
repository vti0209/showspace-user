import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AiConciergeTrigger } from '../../src/components/assistant';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Heart,
} from '../../src/components/ui';
import { PHOTO_ASSETS } from '../../src/data/photoAssets';
import { VEHICLES } from '../../src/data/vehicles';
import { useAppStore } from '../../src/store/useAppStore';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../src/theme';
import { formatMmToMeters, formatVnd } from '../../src/utils/format';

export default function SavedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const savedVehicleIds = useAppStore((s) => s.savedVehicleIds);
  const compareVehicleIds = useAppStore((s) => s.compareVehicleIds);
  const toggleSaveVehicle = useAppStore((s) => s.toggleSaveVehicle);
  const toggleCompareVehicle = useAppStore((s) => s.toggleCompareVehicle);
  const clearCompare = useAppStore((s) => s.clearCompare);

  const savedVehicles = useMemo(
    () => VEHICLES.filter((v) => savedVehicleIds.includes(v.id)),
    [savedVehicleIds]
  );

  const comparePair = useMemo(
    () =>
      compareVehicleIds
        .map((id) => savedVehicles.find((v) => v.id === id))
        .filter((v): v is NonNullable<typeof v> => Boolean(v)),
    [compareVehicleIds, savedVehicles]
  );

  const left = comparePair[0];
  const right = comparePair[1];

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
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={[TYPOGRAPHY.heroDisplay, styles.headerTitle]}>
            Danh sách đã lưu
          </Text>
          <AiConciergeTrigger contextLabel="Danh sách xe đã lưu" />
        </View>
        <Text style={TYPOGRAPHY.bodyText}>
          Chọn bất kỳ 2 xe nào để so sánh thông số và kích thước thực tế cạnh nhau.
        </Text>
      </View>

      {savedVehicles.length === 0 ? (
        <EmptyState
          iconName="heart-outline"
          title="Chưa có xe nào được lưu"
          description="Chạm vào biểu tượng trái tim trên bất kỳ xe máy hoặc ô tô điện nào để lưu và so sánh."
          ctaLabel="Khám phá xe ngay"
          onCtaPress={() => router.push('/(tabs)')}
        />
      ) : (
        <>
          {/* Compare Status Banner */}
          <View style={styles.compareBar}>
            <View style={styles.compareBarLeft}>
              <Ionicons name="git-compare-outline" size={18} color={COLORS.primary} />
              <Text style={TYPOGRAPHY.cardTitle}>
                So sánh ({comparePair.length}/2 đã chọn)
              </Text>
            </View>
            {comparePair.length > 0 && (
              <Pressable
                onPress={clearCompare}
                hitSlop={SPACING.sm}
                accessibilityRole="button"
                accessibilityLabel="Xóa lựa chọn so sánh"
              >
                <Text style={[TYPOGRAPHY.caption, styles.clearLink]}>Bỏ chọn</Text>
              </Pressable>
            )}
          </View>

          {/* Saved Vehicle List */}
          <View style={styles.list}>
            {savedVehicles.map((vehicle) => {
              const selectedForCompare = compareVehicleIds.includes(vehicle.id);
              return (
                <Card key={vehicle.id} style={styles.itemCard}>
                  <View style={styles.itemTop}>
                    <Pressable
                      onPress={() => router.push(`/vehicle/${vehicle.id}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`Mở xem chi tiết 360 độ cho ${vehicle.name}`}
                      style={styles.itemMainTouch}
                    >
                      <Image
                        source={PHOTO_ASSETS[vehicle.photoKey]}
                        style={styles.thumb}
                        resizeMode="contain"
                      />
                      <View style={styles.itemInfo}>
                        <Text style={TYPOGRAPHY.caption}>{vehicle.brand}</Text>
                        <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
                          {vehicle.name}
                        </Text>
                        <Text style={TYPOGRAPHY.price}>
                          {formatVnd(vehicle.priceVnd)}
                        </Text>
                      </View>
                    </Pressable>
                    <Heart
                      saved
                      onToggle={() => toggleSaveVehicle(vehicle.id)}
                      vehicleName={vehicle.name}
                    />
                  </View>

                  <View style={styles.itemActions}>
                    <Button
                      label={selectedForCompare ? 'Đã chọn so sánh' : 'Chọn để so sánh'}
                      variant={selectedForCompare ? 'accent' : 'secondary'}
                      compact
                      iconName={
                        selectedForCompare
                          ? 'checkmark-circle'
                          : 'git-compare-outline'
                      }
                      onPress={() => toggleCompareVehicle(vehicle.id)}
                      style={styles.compareBtn}
                    />
                    <Button
                      label="Xem 360°"
                      variant="ghost"
                      compact
                      onPress={() => router.push(`/vehicle/${vehicle.id}`)}
                    />
                  </View>
                </Card>
              );
            })}
          </View>

          {/* Side-by-Side Comparison Table when 2 vehicles selected */}
          {left && right && (
            <Card style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Badge
                  tone="ev"
                  iconName="git-compare"
                  label="BẢNG SO SÁNH TRỰC TIẾP"
                />
                <Text style={TYPOGRAPHY.sectionTitle}>
                  {left.name} vs {right.name}
                </Text>
                <View style={styles.comparePhotosRow}>
                  <Image
                    source={PHOTO_ASSETS[left.photoKey]}
                    style={styles.comparePhoto}
                    resizeMode="cover"
                  />
                  <Image
                    source={PHOTO_ASSETS[right.photoKey]}
                    style={styles.comparePhoto}
                    resizeMode="cover"
                  />
                </View>
              </View>

              {[
                {
                  label: 'Giá bán',
                  a: formatVnd(left.priceVnd),
                  b: formatVnd(right.priceVnd),
                },
                {
                  label: 'Phân khúc',
                  a: left.isElectric ? `${left.category} · Xe điện` : left.category,
                  b: right.isElectric ? `${right.category} · Xe điện` : right.category,
                },
                {
                  label: 'Động cơ / Pin',
                  a: left.specs.powertrain,
                  b: right.specs.powertrain,
                },
                {
                  label: 'Công suất',
                  a: left.specs.powerOrOutput,
                  b: right.specs.powerOrOutput,
                },
                {
                  label: 'Tầm đi / Bình xăng',
                  a: left.specs.rangeOrTank,
                  b: right.specs.rangeOrTank,
                },
                {
                  label: 'Tốc độ tối đa',
                  a: left.specs.topSpeed,
                  b: right.specs.topSpeed,
                },
                {
                  label: 'Trọng lượng',
                  a: `${left.specs.weightKg} kg`,
                  b: `${right.specs.weightKg} kg`,
                },
                {
                  label: 'Hộp số',
                  a: left.specs.transmission,
                  b: right.specs.transmission,
                },
                {
                  label: 'Kích thước (D×R×C)',
                  a: `${formatMmToMeters(left.dimensions.lengthMm)} × ${formatMmToMeters(left.dimensions.widthMm)} × ${formatMmToMeters(left.dimensions.heightMm)}`,
                  b: `${formatMmToMeters(right.dimensions.lengthMm)} × ${formatMmToMeters(right.dimensions.widthMm)} × ${formatMmToMeters(right.dimensions.heightMm)}`,
                },
                {
                  label: 'Chiều dài cơ sở',
                  a: `${left.dimensions.wheelbaseMm} mm`,
                  b: `${right.dimensions.wheelbaseMm} mm`,
                },
                {
                  label: 'Khoảng sáng gầm',
                  a: `${left.dimensions.groundClearanceMm} mm`,
                  b: `${right.dimensions.groundClearanceMm} mm`,
                },
              ].map((row, idx) => (
                <View
                  key={row.label}
                  style={[styles.tableRow, idx % 2 === 0 && styles.tableRowAlt]}
                >
                  <Text style={[TYPOGRAPHY.caption, styles.colLabel]}>
                    {row.label}
                  </Text>
                  <Text style={[TYPOGRAPHY.caption, styles.colVal]}>{row.a}</Text>
                  <Text style={[TYPOGRAPHY.caption, styles.colVal]}>{row.b}</Text>
                </View>
              ))}
            </Card>
          )}
        </>
      )}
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
    gap: SPACING.md,
  },
  header: {
    gap: SPACING.xs,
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
  compareBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.warmCream,
    borderRadius: RADIUS.button,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.creamSand,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  compareBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  clearLink: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  list: {
    gap: SPACING.sm + 4,
  },
  itemCard: {
    gap: SPACING.sm + 2,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
  },
  itemMainTouch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
  },
  thumb: {
    width: 106,
    height: 70,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.viewerStudioBg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  compareBtn: {
    flex: 1,
  },
  tableCard: {
    gap: SPACING.xs,
  },
  tableHeader: {
    gap: SPACING.xs + 2,
    marginBottom: SPACING.sm,
  },
  comparePhotosRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  comparePhoto: {
    flex: 1,
    height: 84,
    borderRadius: RADIUS.buttonSmall,
    backgroundColor: COLORS.viewport3DBg,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs + 2,
    borderRadius: RADIUS.small,
    gap: SPACING.sm,
  },
  tableRowAlt: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  colLabel: {
    flex: 1,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  colVal: {
    flex: 1.15,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
});
