import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { getVehicleById } from '../../data/vehicles';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Showroom } from '../../types/models';
import { formatDistanceKm } from '../../utils/format';
import { Badge } from '../ui';

interface ShowroomCardProps {
  showroom: Showroom;
  onPress: () => void;
  onSeeOnMap: () => void;
}

export const ShowroomCard: React.FC<ShowroomCardProps> = ({
  showroom,
  onPress,
  onSeeOnMap,
}) => {
  const isHot = showroom.type === 'hot';
  const floorVehicles = showroom.vehicleIds
    .map((id) => getVehicleById(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  return (
    <View style={styles.card}>
      {/* Main Clickable Area: Cover Photo + Showroom Info (Sibling to Footer Buttons) */}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${showroom.name}, ${showroom.city}, ${showroom.district}, ${showroom.rating} sao, trưng bày ${floorVehicles.length} mẫu xe`}
        style={({ pressed }) => [styles.mainTouchArea, pressed && styles.pressed]}
      >
        {/* Real Showroom Interior Cover Photo */}
        <View style={styles.coverWrap}>
          <Image
            source={PHOTO_ASSETS[showroom.panoramaKey]}
            style={styles.coverImage}
            resizeMode="cover"
          />
          <View style={styles.coverTopRow}>
            {isHot ? (
              <Badge
                tone="hot"
                iconName="radio"
                label={`${showroom.liveViewers} ĐANG XEM`}
              />
            ) : (
              <Badge tone="verified" iconName="checkmark-circle" label="ĐÃ XÁC THỰC" />
            )}
            <Badge tone="darkGlass" iconName="cube-outline" label="SHOWROOM 3D" />
          </View>

          <View style={styles.coverBottomBar}>
            <Ionicons name="car-sport-outline" size={14} color={COLORS.onPrimary} />
            <Text numberOfLines={1} style={[TYPOGRAPHY.caption, styles.coverBottomText]}>
              Đang trưng bày {floorVehicles.length} xe tại sảnh
            </Text>
          </View>
        </View>

        {/* Showroom Details + Mini Vehicle Strip */}
        <View style={styles.infoSection}>
          <View style={styles.titleRow}>
            <Text numberOfLines={1} style={[TYPOGRAPHY.cardTitle, styles.name]}>
              {showroom.name}
            </Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={13} color={COLORS.accentLight} />
              <Text style={[TYPOGRAPHY.caption, styles.ratingText]}>
                {showroom.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <Text numberOfLines={1} style={TYPOGRAPHY.caption}>
            {showroom.city} · {showroom.district} · {formatDistanceKm(showroom.distanceKm)}
          </Text>

          {/* Mini thumbnails of real vehicles parked inside this showroom */}
          <View style={styles.miniVehiclesRow}>
            {floorVehicles.slice(0, 3).map((veh) => (
              <View key={veh.id} style={styles.miniVehChip}>
                <Image
                  source={PHOTO_ASSETS[veh.photoKey]}
                  style={styles.miniVehImg}
                  resizeMode="cover"
                />
                <Text numberOfLines={1} style={[TYPOGRAPHY.caption, styles.miniVehName]}>
                  {veh.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Pressable>

      {/* Sibling Action Footer: No Nested <button> Elements on Web */}
      <View style={styles.footerRow}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={`Bước vào Showroom 3D ${showroom.name}`}
          style={({ pressed }) => [styles.enterPill, pressed && styles.pressed]}
        >
          <Ionicons name="enter-outline" size={15} color={COLORS.onPrimary} />
          <Text style={[TYPOGRAPHY.caption, styles.tourLink]}>
            Bước vào Showroom 3D ›
          </Text>
        </Pressable>

        <Pressable
          onPress={onSeeOnMap}
          hitSlop={SPACING.sm}
          accessibilityRole="button"
          accessibilityLabel={`Xem ${showroom.name} trên bản đồ`}
          style={({ pressed }) => [styles.mapBtn, pressed && styles.pressed]}
        >
          <Text style={[TYPOGRAPHY.caption, styles.mapLink]}>Bản đồ ›</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: SIZES.showroomCardWidth,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    overflow: 'hidden',
    justifyContent: 'space-between',
    ...SHADOWS.cardStyle,
  },
  mainTouchArea: {
    flexGrow: 1,
  },
  pressed: {
    opacity: 0.9,
  },
  coverWrap: {
    height: SIZES.showroomCoverHeight,
    backgroundColor: COLORS.viewport3DBg,
    justifyContent: 'space-between',
  },
  coverImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  coverTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.sm + 2,
    gap: SPACING.xs,
  },
  coverBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.glassDarkBg,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 2,
  },
  coverBottomText: {
    color: COLORS.onPrimary,
    fontWeight: '600',
  },
  infoSection: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs + 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  name: {
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  miniVehiclesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
    marginTop: 2,
  },
  miniVehChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.pill,
    paddingRight: SPACING.sm,
    paddingLeft: 3,
    paddingVertical: 3,
    maxWidth: '48%',
  },
  miniVehImg: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.pill,
  },
  miniVehName: {
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  footerRow: {
    marginHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    borderTopWidth: SIZES.hairline,
    borderTopColor: COLORS.borderAlt,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  enterPill: {
    minHeight: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
  },
  tourLink: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  mapBtn: {
    minHeight: SIZES.chip,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
  },
  mapLink: {
    color: COLORS.tealDeep,
    fontWeight: '700',
  },
});
