import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { getVehicleById } from '../../data/vehicles';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Showroom } from '../../types/models';
import { formatDistanceKm, formatVnd } from '../../utils/format';
import { Badge, BottomSheet, Button } from '../ui';

interface ShowroomMapSheetProps {
  showroom: Showroom | null;
  onClose: () => void;
  onEnterShowroom: (showroom: Showroom) => void;
  onDirections: (showroom: Showroom) => void;
}

export const ShowroomMapSheet: React.FC<ShowroomMapSheetProps> = ({
  showroom,
  onClose,
  onEnterShowroom,
  onDirections,
}) => {
  if (!showroom) return null;

  const featured = getVehicleById(showroom.featuredVehicleId);
  const floorVehicles = showroom.vehicleIds
    .map((id) => getVehicleById(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));
  const isHot = showroom.type === 'hot';

  return (
    <BottomSheet visible={Boolean(showroom)} onClose={onClose}>
      <View style={styles.container}>
        {/* Real Showroom Hall Cover Photo */}
        <View style={styles.coverBox}>
          <Image
            source={PHOTO_ASSETS[showroom.panoramaKey]}
            style={styles.coverImage}
            resizeMode="cover"
          />
          <View style={styles.coverBadges}>
            {isHot ? (
              <Badge
                tone="hot"
                iconName="radio"
                label={`${showroom.liveViewers} ĐANG XEM`}
              />
            ) : (
              <Badge tone="verified" iconName="checkmark-circle" label="ĐÃ XÁC THỰC" />
            )}
            <Badge
              tone="darkGlass"
              iconName="car-sport-outline"
              label={`${floorVehicles.length} XE TẠI SẢNH`}
            />
          </View>
        </View>

        <View style={styles.titleRow}>
          <Text style={[TYPOGRAPHY.sectionTitle, styles.titleText]}>
            {showroom.name}
          </Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={COLORS.accentLight} />
            <Text style={[TYPOGRAPHY.caption, styles.ratingText]}>
              {showroom.rating.toFixed(1)} · {formatDistanceKm(showroom.distanceKm)}
            </Text>
          </View>
        </View>
        <Text style={TYPOGRAPHY.caption}>{showroom.address}</Text>

        {featured && (
          <View style={styles.featuredCard}>
            <Image
              source={PHOTO_ASSETS[featured.photoKey]}
              style={styles.thumbImg}
              resizeMode="cover"
            />
            <View style={styles.featuredInfo}>
              <Text style={TYPOGRAPHY.microTag}>XE NỔI BẬT TẠI SẢNH</Text>
              <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
                {featured.name}
              </Text>
              <Text style={TYPOGRAPHY.price}>{formatVnd(featured.priceVnd)}</Text>
            </View>
          </View>
        )}

        <View style={styles.actionsRow}>
          <Button
            label="Chỉ đường"
            variant="secondary"
            iconName="navigate-outline"
            onPress={() => onDirections(showroom)}
            style={styles.dirBtn}
          />
          <Button
            label="Bước vào Showroom 3D"
            variant="primary"
            iconName="cube-outline"
            onPress={() => onEnterShowroom(showroom)}
            style={styles.enterBtn}
          />
        </View>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm + 2,
  },
  coverBox: {
    height: 138,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    backgroundColor: COLORS.viewport3DBg,
  },
  coverImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  coverBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleText: {
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  ratingText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  featuredCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md - 4,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 2,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
  },
  thumbImg: {
    width: 96,
    height: 64,
    borderRadius: RADIUS.buttonSmall,
    backgroundColor: COLORS.viewport3DBg,
  },
  featuredInfo: {
    flex: 1,
    gap: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  dirBtn: {
    flex: 1,
  },
  enterBtn: {
    flex: 1.65,
  },
});
