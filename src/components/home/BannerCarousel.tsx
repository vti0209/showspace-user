import React, { useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HOME_BANNERS } from '../../data/banners';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { BannerItem } from '../../types/models';

interface BannerCarouselProps {
  onPressBanner: (banner: BannerItem) => void;
}

export const BannerCarousel: React.FC<BannerCarouselProps> = ({ onPressBanner }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = Math.min(screenWidth - SPACING.screenPadding * 2, 520);

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / (cardWidth + SPACING.sm));
    setActiveIndex(Math.max(0, Math.min(HOME_BANNERS.length - 1, idx)));
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        snapToInterval={cardWidth + SPACING.sm}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        contentContainerStyle={styles.scrollContent}
      >
        {HOME_BANNERS.map((banner, index) => {
          const bgPhoto =
            index === 0
              ? PHOTO_ASSETS.showroomHallMain
              : index === 1
                ? PHOTO_ASSETS.showroomEvPanorama
                : PHOTO_ASSETS.vehicleWhiteSuv;

          const badgeColor =
            banner.accentRole === 'primary'
              ? COLORS.accentLight
              : banner.accentRole === 'accent'
                ? COLORS.accentLight
                : COLORS.teal;

          return (
            <Pressable
              key={banner.id}
              onPress={() => onPressBanner(banner)}
              accessibilityRole="button"
              accessibilityLabel={`${banner.title}. ${banner.ctaLabel}`}
              style={({ pressed }) => [
                styles.bannerCard,
                { width: cardWidth },
                pressed && styles.pressed,
              ]}
            >
              <Image
                source={bgPhoto}
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
              />
              <View style={styles.scrim} />

              <View style={styles.bannerTop}>
                <View style={styles.tagPill}>
                  <Ionicons name="cube-outline" size={13} color={badgeColor} />
                  <Text style={[TYPOGRAPHY.microTag, { color: badgeColor }]}>
                    {banner.tag}
                  </Text>
                </View>
                <View style={styles.ctaMiniPill}>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.onPrimary} />
                </View>
              </View>

              <View style={styles.bottomCopy}>
                <Text style={[TYPOGRAPHY.sectionTitle, styles.bannerTitle]}>
                  {banner.title}
                </Text>
                <Text
                  numberOfLines={2}
                  style={[TYPOGRAPHY.caption, styles.bannerSubtitle]}
                >
                  {banner.subtitle}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View
        style={styles.dotsRow}
        accessibilityLabel={`Trang ${activeIndex + 1} trên ${HOME_BANNERS.length}`}
      >
        {HOME_BANNERS.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                setActiveIndex(idx);
                scrollRef.current?.scrollTo({
                  x: idx * (cardWidth + SPACING.sm),
                  animated: true,
                });
              }}
              hitSlop={SPACING.sm}
              accessibilityRole="button"
              accessibilityLabel={`Chuyển đến banner ${idx + 1}`}
              style={[styles.dot, active ? styles.dotActive : styles.dotIdle]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.sm,
  },
  scrollContent: {
    gap: SPACING.sm,
  },
  bannerCard: {
    minHeight: SIZES.bannerHeight + 18,
    borderRadius: RADIUS.card,
    padding: SPACING.md,
    justifyContent: 'space-between',
    overflow: 'hidden',
    backgroundColor: COLORS.viewport3DBg,
    ...SHADOWS.cardStyle,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.viewportOverlay,
  },
  pressed: {
    opacity: 0.92,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
  },
  ctaMiniPill: {
    width: SIZES.chip,
    height: SIZES.chip,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
  },
  bottomCopy: {
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  bannerTitle: {
    color: COLORS.onPrimary,
  },
  bannerSubtitle: {
    color: COLORS.whiteSoft,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  dot: {
    height: SIZES.dotSm - 2,
    borderRadius: RADIUS.pill,
  },
  dotActive: {
    width: SIZES.dotLg,
    backgroundColor: COLORS.primary,
  },
  dotIdle: {
    width: SIZES.dotSm - 2,
    backgroundColor: COLORS.border,
  },
});
