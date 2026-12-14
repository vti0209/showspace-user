import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PHOTO_ASSETS, SHOWROOM_STAGE_HD } from '../../data/photoAssets';
import { getShowroomById } from '../../data/showrooms';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Vehicle } from '../../types/models';
import { formatVnd } from '../../utils/format';
import { Badge, Heart } from '../ui';

interface VehicleCardProps {
  vehicle: Vehicle;
  saved: boolean;
  onToggleSave: () => void;
  onPress: () => void;
  onInspectSpecs?: () => void;
  compact?: boolean;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  saved,
  onToggleSave,
  onPress,
  onInspectSpecs,
  compact = false,
}) => {
  const showroom = getShowroomById(vehicle.showroomId);

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      {/* Real Vehicle Photo (Heart is an overlay sibling to the image button, never nested!) */}
      <View style={[styles.thumb, compact && styles.thumbCompact]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Xem ${vehicle.name}, ${formatVnd(vehicle.priceVnd)}`}
          style={({ pressed }) => [styles.thumbPressArea, pressed && styles.pressed]}
        >
          <Image
            source={SHOWROOM_STAGE_HD}
            style={styles.stageBackdrop}
            resizeMode="cover"
          />
          <Image
            source={PHOTO_ASSETS[vehicle.photoKey]}
            style={[styles.photo, !compact && styles.photoAboveOverlay]}
            resizeMode="contain"
          />
          <View pointerEvents="none" style={styles.badgeWrap}>
            {vehicle.isElectric ? (
              <Badge tone="ev" label="XE ĐIỆN" iconName="flash" />
            ) : (
              <Badge
                tone="darkGlass"
                label={vehicle.category}
                iconName="speedometer-outline"
              />
            )}
          </View>

          {!compact && showroom && (
            <View pointerEvents="none" style={styles.showroomOverlayBar}>
              <Ionicons name="storefront-outline" size={13} color={COLORS.teal} />
              <Text
                numberOfLines={1}
                style={[TYPOGRAPHY.caption, styles.showroomOverlayText]}
              >
                Trưng bày tại: {showroom.name} ({showroom.city})
              </Text>
            </View>
          )}
        </Pressable>

        <View style={styles.heartFloating}>
          <Heart
            saved={saved}
            onToggle={onToggleSave}
            darkSurface
            vehicleName={vehicle.name}
          />
        </View>
      </View>

      {/* Details & Sibling Action Buttons */}
      <View style={styles.body}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`${vehicle.name}, ${formatVnd(vehicle.priceVnd)}`}
          style={({ pressed }) => [styles.infoPressArea, pressed && styles.pressed]}
        >
          <Text numberOfLines={1} style={TYPOGRAPHY.caption}>
            {vehicle.brand} · {vehicle.finishName}
          </Text>
          <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
            {vehicle.name}
          </Text>
        </Pressable>

        <View style={styles.priceRow}>
          <Text style={TYPOGRAPHY.price}>{formatVnd(vehicle.priceVnd)}</Text>
          {onInspectSpecs && !compact ? (
            <View style={styles.cardLinksRow}>
              <Pressable
                onPress={onInspectSpecs}
                hitSlop={SPACING.xs}
                accessibilityRole="button"
                accessibilityLabel={`Xem thông số ${vehicle.name}`}
                style={({ pressed }) => [styles.specsBtn, pressed && styles.pressed]}
              >
                <Text style={[TYPOGRAPHY.caption, styles.specsText]}>
                  Thông số
                </Text>
              </Pressable>
              <Pressable
                onPress={onPress}
                hitSlop={SPACING.xs}
                accessibilityRole="button"
                accessibilityLabel={`Vào Showroom xem ${vehicle.name}`}
                style={({ pressed }) => [styles.showroomBtn, pressed && styles.pressed]}
              >
                <Text style={[TYPOGRAPHY.caption, styles.viewShowroom]}>
                  Vào Showroom ›
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={onPress}
              hitSlop={SPACING.xs}
              accessibilityRole="button"
              accessibilityLabel={`Chi tiết 360 độ ${vehicle.name}`}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={[TYPOGRAPHY.caption, styles.view360]}>
                Chi tiết 360° ›
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.cardStyle,
  },
  cardCompact: {
    width: 204,
  },
  pressed: {
    opacity: 0.9,
  },
  thumb: {
    height: 184,
    backgroundColor: COLORS.viewerStudioBg,
    position: 'relative',
  },
  thumbCompact: {
    height: 126,
  },
  thumbPressArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  stageBackdrop: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  photo: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  photoAboveOverlay: {
    bottom: 24,
  },
  badgeWrap: {
    padding: SPACING.sm,
    alignSelf: 'flex-start',
  },
  heartFloating: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },
  showroomOverlayBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.glassDarkBg,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 2,
  },
  showroomOverlayText: {
    color: COLORS.onPrimary,
    flex: 1,
  },
  body: {
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  infoPressArea: {
    gap: SPACING.xs,
  },
  priceRow: {
    marginTop: SPACING.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  cardLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  specsBtn: {
    minHeight: SIZES.chip,
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADIUS.pill,
  },
  specsText: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  showroomBtn: {
    minHeight: SIZES.chip,
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADIUS.pill,
  },
  viewShowroom: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  view360: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
