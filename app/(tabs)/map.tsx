import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AiConciergeTrigger } from '../../src/components/assistant';
import { DaNangMobaMap } from '../../src/components/map/DaNangMobaMap';
import { ShowroomMapSheet } from '../../src/components/map/ShowroomMapSheet';
import { Chip } from '../../src/components/ui';
import {
  CITIES_LIST,
  getShowroomById,
  SHOWROOMS,
} from '../../src/data/showrooms';
import { useAppStore } from '../../src/store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../../src/theme';
import { CityFilter, MapFilter, Showroom } from '../../src/types/models';

const MAP_FILTERS: MapFilter[] = ['Tất cả', 'Đã xác thực', 'Đang hot'];

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const mapFilter = useAppStore((s) => s.mapFilter);
  const selectedCity = useAppStore((s) => s.selectedCity);
  const focusedShowroomId = useAppStore((s) => s.focusedShowroomId);

  const setMapFilter = useAppStore((s) => s.setMapFilter);
  const setSelectedCity = useAppStore((s) => s.setSelectedCity);
  const setFocusedShowroomId = useAppStore((s) => s.setFocusedShowroomId);
  const showToast = useAppStore((s) => s.showToast);

  const [selectedShowroom, setSelectedShowroom] = useState<Showroom | null>(null);

  const focusTarget = useMemo(
    () => (focusedShowroomId ? getShowroomById(focusedShowroomId) ?? null : null),
    [focusedShowroomId]
  );

  useEffect(() => {
    if (focusTarget) {
      setSelectedCity(focusTarget.city);
      setSelectedShowroom(focusTarget);
    }
  }, [focusTarget, setSelectedCity]);

  const filteredShowrooms = useMemo(() => {
    return SHOWROOMS.filter((s) => {
      if (selectedCity !== 'Toàn quốc' && s.city !== selectedCity) return false;
      if (mapFilter === 'Đã xác thực' && s.type !== 'verified') return false;
      if (mapFilter === 'Đang hot' && s.type !== 'hot') return false;
      return true;
    });
  }, [mapFilter, selectedCity]);

  const handleEnterShowroom = (showroom: Showroom) => {
    setSelectedShowroom(null);
    setFocusedShowroomId(null);
    router.push(`/showroom/${showroom.id}`);
  };

  const handleDirections = (showroom: Showroom) => {
    showToast(
      `Đã tạo lộ trình: ${showroom.distanceKm.toFixed(1)} km đến ${showroom.address}`,
      'info'
    );
  };

  return (
    <View style={styles.screen}>
      <DaNangMobaMap
        showrooms={filteredShowrooms}
        cityScope={selectedCity}
        selectedShowroomId={selectedShowroom?.id ?? null}
        onSelectShowroom={(s) => setSelectedShowroom(s)}
        onClearSelection={() => {
          setSelectedShowroom(null);
          setFocusedShowroomId(null);
        }}
        focusTarget={focusTarget}
      />

      {/* Top Glass-Dark HUD: Nationwide City Switcher + Status Filters */}
      <View
        pointerEvents="box-none"
        style={[
          styles.topHud,
          { top: Math.max(insets.top, SPACING.md) },
        ]}
      >
        <View pointerEvents="box-none" style={styles.hudTopRow}>
          <View style={styles.titlePill}>
            <Ionicons name="compass" size={15} color={COLORS.teal} />
            <Text numberOfLines={1} style={[TYPOGRAPHY.caption, styles.hudTitle]}>
              Bản đồ ({selectedCity}) · {filteredShowrooms.length} điểm
            </Text>
          </View>
          <AiConciergeTrigger
            variant="glassDark"
            contextLabel={`Bản đồ Showroom (${selectedCity})`}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
        >
          {CITIES_LIST.map((city) => (
            <Chip
              key={city}
              label={city}
              variant="glassDark"
              selected={selectedCity === city}
              onPress={() => {
                setSelectedCity(city as CityFilter);
                setSelectedShowroom(null);
              }}
            />
          ))}
        </ScrollView>

        <View style={styles.filtersRow}>
          {MAP_FILTERS.map((filter) => (
            <Chip
              key={filter}
              label={filter}
              variant="glassDark"
              selected={mapFilter === filter}
              onPress={() => {
                setMapFilter(filter);
                setSelectedShowroom(null);
              }}
            />
          ))}
        </View>
      </View>

      {/* Bottom Legend Strip */}
      {!selectedShowroom && (
        <View pointerEvents="none" style={styles.legendPill}>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: COLORS.mapDotVerified },
              ]}
            />
            <Text style={[TYPOGRAPHY.microTag, styles.legendText]}>
              Đã xác thực
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: COLORS.mapDotHot }]}
            />
            <Text style={[TYPOGRAPHY.microTag, styles.legendText]}>
              Đang hot
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: COLORS.teal }]}
            />
            <Text style={[TYPOGRAPHY.microTag, styles.legendText]}>Bạn</Text>
          </View>
        </View>
      )}

      {/* Selected Showroom Sheet */}
      <ShowroomMapSheet
        showroom={selectedShowroom}
        onClose={() => {
          setSelectedShowroom(null);
          setFocusedShowroomId(null);
        }}
        onEnterShowroom={handleEnterShowroom}
        onDirections={handleDirections}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.viewport3DBg,
  },
  topHud: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    gap: SPACING.xs + 3,
  },
  hudTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titlePill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: 1,
    borderColor: COLORS.glassDarkBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 2,
    ...SHADOWS.hudStyle,
  },
  hudTitle: {
    color: COLORS.onPrimary,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: SPACING.xs + 3,
  },
  legendPill: {
    position: 'absolute',
    left: SPACING.md,
    bottom: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md - 2,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: 1,
    borderColor: COLORS.glassDarkBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 1,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.mapDotBorder,
  },
  legendText: {
    color: COLORS.onPrimary,
  },
});
