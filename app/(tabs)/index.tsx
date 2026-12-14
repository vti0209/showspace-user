import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { WelcomeAiAssistant } from '../../src/components/assistant';
import { BannerCarousel } from '../../src/components/home/BannerCarousel';
import { GuestDownloadBanner } from '../../src/components/home/GuestDownloadBanner';
import { QuickActions } from '../../src/components/home/QuickActions';
import { ShowroomCard } from '../../src/components/home/ShowroomCard';
import { VehicleCard } from '../../src/components/home/VehicleCard';
import {
  Chip,
  EmptyState,
  Input,
  Logo,
  Skeleton,
} from '../../src/components/ui';
import {
  CITIES_LIST,
  DISTANCE_FILTERS,
  SHOWROOMS,
} from '../../src/data/showrooms';
import { VEHICLES } from '../../src/data/vehicles';
import { useAppStore } from '../../src/store/useAppStore';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../src/theme';
import {
  BannerItem,
  CategoryFilter,
  CityFilter,
  DistanceFilter,
} from '../../src/types/models';

const CATEGORIES: CategoryFilter[] = ['Tất cả', 'Xe máy', 'Ô tô', 'Xe điện'];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const user = useAppStore((s) => s.user);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const selectedCategory = useAppStore((s) => s.selectedCategory);
  const selectedCity = useAppStore((s) => s.selectedCity);
  const selectedDistrict = useAppStore((s) => s.selectedDistrict);
  const selectedDistance = useAppStore((s) => s.selectedDistance);
  const savedVehicleIds = useAppStore((s) => s.savedVehicleIds);
  const recentVehicleIds = useAppStore((s) => s.recentVehicleIds);
  const guestBannerDismissed = useAppStore((s) => s.guestBannerDismissed);

  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const setSelectedCategory = useAppStore((s) => s.setSelectedCategory);
  const setSelectedCity = useAppStore((s) => s.setSelectedCity);
  const setSelectedDistrict = useAppStore((s) => s.setSelectedDistrict);
  const setSelectedDistance = useAppStore((s) => s.setSelectedDistance);
  const toggleSaveVehicle = useAppStore((s) => s.toggleSaveVehicle);
  const setFocusedShowroomId = useAppStore((s) => s.setFocusedShowroomId);
  const dismissGuestBanner = useAppStore((s) => s.dismissGuestBanner);
  const showToast = useAppStore((s) => s.showToast);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('Đã cập nhật trạng thái 14 Showroom 3D toàn quốc', 'info');
    }, 650);
  };

  const query = searchQuery.trim().toLowerCase();

  // Dynamic districts for selected city
  const availableDistricts = useMemo(() => {
    if (selectedCity === 'Toàn quốc') return [];
    const set = new Set<string>();
    for (const sr of SHOWROOMS) {
      if (sr.city === selectedCity) set.add(sr.district);
    }
    return ['Tất cả quận/huyện', ...Array.from(set)];
  }, [selectedCity]);

  const filteredShowrooms = useMemo(() => {
    const list = SHOWROOMS.filter((s) => {
      if (selectedCity !== 'Toàn quốc' && s.city !== selectedCity) return false;
      if (
        selectedCity !== 'Toàn quốc' &&
        selectedDistrict !== 'Tất cả quận/huyện' &&
        s.district !== selectedDistrict
      ) {
        return false;
      }
      if (selectedDistance === 'Dưới 5 km' && s.distanceKm > 5) return false;
      if (selectedDistance === 'Dưới 15 km' && s.distanceKm > 15) return false;

      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.city.toLowerCase().includes(query) ||
        s.district.toLowerCase().includes(query) ||
        s.region.toLowerCase().includes(query) ||
        s.address.toLowerCase().includes(query)
      );
    });

    return list.sort((a, b) => {
      if (selectedDistance !== 'Mọi khoảng cách') {
        return a.distanceKm - b.distanceKm;
      }
      if (b.liveViewers !== a.liveViewers) return b.liveViewers - a.liveViewers;
      return b.rating - a.rating;
    });
  }, [query, selectedCity, selectedDistrict, selectedDistance]);

  const filteredVehicles = useMemo(() => {
    const allowedVehicleIds =
      selectedCity === 'Toàn quốc' && selectedDistance === 'Mọi khoảng cách'
        ? null
        : new Set(filteredShowrooms.flatMap((s) => s.vehicleIds));

    return VEHICLES.filter((v) => {
      if (allowedVehicleIds && !allowedVehicleIds.has(v.id)) return false;

      const matchesCat =
        selectedCategory === 'Tất cả'
          ? true
          : selectedCategory === 'Xe điện'
            ? v.category === 'Xe điện' || v.isElectric
            : v.category === selectedCategory;

      if (!matchesCat) return false;
      if (!query) return true;

      return (
        v.name.toLowerCase().includes(query) ||
        v.brand.toLowerCase().includes(query) ||
        v.category.toLowerCase().includes(query) ||
        v.finishName.toLowerCase().includes(query)
      );
    });
  }, [filteredShowrooms, query, selectedCategory, selectedCity, selectedDistance]);

  const recentVehicles = useMemo(() => {
    return recentVehicleIds
      .map((id) => VEHICLES.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v))
      .slice(0, 4);
  }, [recentVehicleIds]);

  const handleBannerPress = (banner: BannerItem) => {
    router.push(banner.targetRoute as never);
  };

  const handleQuickAction = (id: 'qr' | 'near' | 'saved' | 'bookings') => {
    if (id === 'qr') router.push('/qr-scan');
    if (id === 'near') router.push('/(tabs)/map');
    if (id === 'saved') router.push('/(tabs)/saved');
    if (id === 'bookings') router.push('/(tabs)/me');
  };

  const handleSeeOnMap = (showroomId: string) => {
    setFocusedShowroomId(showroomId);
    router.push('/(tabs)/map');
  };

  const topPadding = Math.max(insets.top, SPACING.md);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding, paddingBottom: SPACING.xl },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={COLORS.primary}
        />
      }
    >
      <View style={styles.maxContainer}>
        {/* Top Bar: Wordmark + Notification Bell */}
        <View style={styles.topBar}>
          <Logo />
          <Pressable
            onPress={() =>
              showToast(
                '14 Showroom 3D tại Hà Nội, TP.HCM, Đà Nẵng, Hải Phòng & Cần Thơ đang mở cửa trực tuyến',
                'info'
              )
            }
            accessibilityRole="button"
            accessibilityLabel="Thông báo"
            style={styles.bellBtn}
          >
            <Ionicons
              name="notifications-outline"
              size={21}
              color={COLORS.textPrimary}
            />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        {/* Location Chip + Hero Copy */}
        <View style={styles.heroBlock}>
          <Pressable
            onPress={() => router.push('/(tabs)/map')}
            accessibilityRole="button"
            accessibilityLabel={`Khu vực ${selectedCity}, mở bản đồ showroom`}
            style={styles.locationChip}
          >
            <Ionicons name="location" size={14} color={COLORS.primary} />
            <Text style={[TYPOGRAPHY.caption, styles.locationText]}>
              {selectedCity === 'Toàn quốc'
                ? 'Toàn quốc · 14 Showroom'
                : selectedCity}
            </Text>
            <Ionicons
              name="chevron-forward"
              size={13}
              color={COLORS.textSecondary}
            />
          </Pressable>
          <Text style={TYPOGRAPHY.heroDisplay}>
            Khám phá từng chi tiết, từ mọi nơi.
          </Text>
        </View>

        {/* Live Search */}
        <Input
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
          placeholder="Tìm xe, hãng hoặc tỉnh/thành (Hà Nội, TP.HCM, Đà Nẵng...)"
          accessibilityLabel="Tìm kiếm xe và showroom trên toàn quốc"
        />

        {/* Welcoming AI Concierge Banner */}
        <WelcomeAiAssistant contextLabel="Trang chủ ShowSpace 3D" />

        {refreshing ? (
          <View style={styles.skeletonWrap}>
            <Skeleton height={SIZES.bannerHeight} borderRadius={RADIUS.card} />
            <View style={styles.skeletonRow}>
              <Skeleton width="48%" height={84} />
              <Skeleton width="48%" height={84} />
            </View>
            <Skeleton height={180} borderRadius={RADIUS.card} />
          </View>
        ) : (
          <>
            {/* Horizontal Snap Banner Carousel */}
            <BannerCarousel onPressBanner={handleBannerPress} />

            {/* 4 Quick Actions */}
            <QuickActions onSelect={handleQuickAction} />

            {/* Nationwide City / Province Filter Chips */}
            <View style={styles.filterGroup}>
              <Text style={TYPOGRAPHY.microTag}>
                HỆ THỐNG SHOWROOM TOÀN QUỐC
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {CITIES_LIST.map((city) => (
                  <Chip
                    key={city}
                    label={city}
                    iconName={city === 'Toàn quốc' ? 'globe-outline' : 'location-outline'}
                    selected={selectedCity === city}
                    onPress={() => setSelectedCity(city as CityFilter)}
                  />
                ))}
              </ScrollView>

              {/* District + Distance Sub-filters */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {availableDistricts.map((dist) => (
                  <Chip
                    key={dist}
                    label={dist}
                    variant="warm"
                    selected={selectedDistrict === dist}
                    onPress={() => setSelectedDistrict(dist)}
                  />
                ))}
                {DISTANCE_FILTERS.map((df) => (
                  <Chip
                    key={df}
                    label={df}
                    iconName="navigate-outline"
                    variant="warm"
                    selected={selectedDistance === df}
                    onPress={() => setSelectedDistance(df as DistanceFilter)}
                  />
                ))}
              </ScrollView>
            </View>

            {/* Recently Viewed (max 4, shown only when non-empty) */}
            {recentVehicles.length > 0 && (
              <View style={styles.section}>
                <Text style={TYPOGRAPHY.sectionTitle}>Đã xem gần đây</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                >
                  {recentVehicles.map((vehicle) => (
                    <VehicleCard
                      key={`recent-${vehicle.id}`}
                      vehicle={vehicle}
                      compact
                      saved={savedVehicleIds.includes(vehicle.id)}
                      onToggleSave={() => toggleSaveVehicle(vehicle.id)}
                      onPress={() => router.push(`/vehicle/${vehicle.id}`)}
                    />
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Popular Showrooms */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={TYPOGRAPHY.sectionTitle}>
                  Showroom 3D ({filteredShowrooms.length})
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/map')}
                  hitSlop={SPACING.sm}
                  accessibilityRole="button"
                  accessibilityLabel="Mở bản đồ showroom toàn quốc"
                >
                  <Text style={[TYPOGRAPHY.caption, styles.seeAllLink]}>
                    Xem trên bản đồ ›
                  </Text>
                </Pressable>
              </View>

              {filteredShowrooms.length === 0 ? (
                <EmptyState
                  iconName="storefront-outline"
                  title="Chưa có showroom khớp bộ lọc"
                  description="Hãy chọn Toàn quốc hoặc mở rộng khoảng cách tìm kiếm."
                  ctaLabel="Xem toàn quốc"
                  onCtaPress={() => {
                    setSelectedCity('Toàn quốc');
                    setSelectedDistance('Mọi khoảng cách');
                    setSearchQuery('');
                  }}
                />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalList}
                >
                  {filteredShowrooms.map((showroom) => (
                    <ShowroomCard
                      key={showroom.id}
                      showroom={showroom}
                      onPress={() => router.push(`/showroom/${showroom.id}`)}
                      onSeeOnMap={() => handleSeeOnMap(showroom.id)}
                    />
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Category Filter Chips for Vehicles */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  selected={selectedCategory === cat}
                  onPress={() => setSelectedCategory(cat)}
                />
              ))}
            </ScrollView>

            {/* Vehicles on Showroom Floors */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={TYPOGRAPHY.sectionTitle}>
                  Xe 3D trưng bày tại Showroom
                </Text>
                <Text style={TYPOGRAPHY.caption}>
                  {filteredVehicles.length} mẫu xe
                </Text>
              </View>

              {filteredVehicles.length === 0 ? (
                <EmptyState
                  iconName="car-sport-outline"
                  title="Không tìm thấy xe phù hợp"
                  description="Không tìm thấy xe phù hợp. Hãy thử từ khóa hoặc danh mục khác."
                  ctaLabel="Đặt lại bộ lọc"
                  onCtaPress={() => {
                    setSearchQuery('');
                    setSelectedCategory('Tất cả');
                    setSelectedCity('Toàn quốc');
                    setSelectedDistance('Mọi khoảng cách');
                  }}
                />
              ) : (
                <View style={styles.vehiclesGrid}>
                  {filteredVehicles.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      saved={savedVehicleIds.includes(vehicle.id)}
                      onToggleSave={() => toggleSaveVehicle(vehicle.id)}
                      onPress={() =>
                        router.push(
                          `/showroom/${vehicle.showroomId}?highlight=${vehicle.id}` as never
                        )
                      }
                      onInspectSpecs={() =>
                        router.push(`/vehicle/${vehicle.id}`)
                      }
                    />
                  ))}
                </View>
              )}
            </View>

            {/* Guest-only App Download Soft Prompt */}
            {!user && !guestBannerDismissed && (
              <GuestDownloadBanner
                onPressDownload={() =>
                  showToast(
                    'Đã sao chép liên kết tải app — hoặc tiếp tục trải nghiệm 3D trên trình duyệt!',
                    'success'
                  )
                }
                onDismiss={dismissGuestBanner}
              />
            )}

            <Text style={[TYPOGRAPHY.caption, styles.footerNote]}>
              Khám phá ngay trên trình duyệt — Không cần cài đặt ứng dụng.
            </Text>
          </>
        )}
      </View>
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
    alignItems: 'center',
  },
  maxContainer: {
    width: '100%',
    maxWidth: 1080,
    gap: SPACING.sectionGap,
  },
  topBar: {
    minHeight: SIZES.topAppBar - 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bellBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: SIZES.dotSm,
    height: SIZES.dotSm,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.error,
  },
  heroBlock: {
    gap: SPACING.sm,
  },
  locationChip: {
    alignSelf: 'flex-start',
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm + 4,
  },
  locationText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  filterGroup: {
    gap: SPACING.sm,
  },
  chipsRow: {
    gap: SPACING.sm,
  },
  section: {
    gap: SPACING.sm + 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAllLink: {
    color: COLORS.tealDeep,
    fontWeight: '700',
  },
  horizontalList: {
    gap: SPACING.sm + 4,
    paddingRight: SPACING.sm,
  },
  vehiclesGrid: {
    gap: SPACING.md,
  },
  skeletonWrap: {
    gap: SPACING.md,
  },
  skeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerNote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    paddingVertical: SPACING.xs,
  },
});
