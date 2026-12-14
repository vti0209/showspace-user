import React, { useEffect, useMemo, useState } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { VehicleCard } from '../../src/components/home/VehicleCard';
import { Badge, Button, Card, Chip, EmptyState } from '../../src/components/ui';
import { ShowroomPanorama360 } from '../../src/components/viewer/ShowroomPanorama360';
import { BRAND_ASSETS } from '../../src/data/brandAssets';
import { PHOTO_ASSETS } from '../../src/data/photoAssets';
import { getShowroomById, SHOWROOMS } from '../../src/data/showrooms';
import { VEHICLES } from '../../src/data/vehicles';
import { useAppStore } from '../../src/store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../src/theme';
import { Vehicle } from '../../src/types/models';
import {
  speakVietnameseAiVoice,
  stopAiVoiceSpeech,
} from '../../src/utils/aiVoiceSpeech';
import { formatDistanceKm } from '../../src/utils/format';

export default function ShowroomDetailScreen() {
  const { id, highlight } = useLocalSearchParams<{
    id: string;
    highlight?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const savedVehicleIds = useAppStore((s) => s.savedVehicleIds);
  const toggleSaveVehicle = useAppStore((s) => s.toggleSaveVehicle);
  const setFocusedShowroomId = useAppStore((s) => s.setFocusedShowroomId);
  const requestBooking = useAppStore((s) => s.requestBooking);
  const recordVehicleView = useAppStore((s) => s.recordVehicleView);
  const openAiConcierge = useAppStore((s) => s.openAiConcierge);

  const showroom = useMemo(
    () => getShowroomById(id ?? '') ?? SHOWROOMS[0],
    [id]
  );

  const showroomVehicles = useMemo(
    () => VEHICLES.filter((v) => showroom.vehicleIds.includes(v.id)),
    [showroom]
  );

  const vehiclesById = useMemo(() => {
    const map: Record<string, Vehicle> = {};
    for (const v of VEHICLES) map[v.id] = v;
    return map;
  }, []);

  const vehiclePhotoMap = useMemo(() => {
    const map: Record<string, ImageSourcePropType> = {};
    for (const v of VEHICLES) map[v.id] = PHOTO_ASSETS[v.photoKey];
    return map;
  }, []);

  useEffect(() => {
    if (highlight) {
      recordVehicleView(highlight);
    } else if (showroom?.featuredVehicleId) {
      recordVehicleView(showroom.featuredVehicleId);
    }
  }, [highlight, recordVehicleView, showroom?.featuredVehicleId]);

  const [aiReply, setAiReply] = useState<string>(showroom.aiReceptionistGreeting);
  const aiSpeakingId = useAppStore((s) => s.aiSpeakingId);
  const setAiSpeakingId = useAppStore((s) => s.setAiSpeakingId);
  const showroomSpeechId = `showroom-ai-${showroom.id}`;
  const isShowroomSpeaking = aiSpeakingId === showroomSpeechId;

  useEffect(() => {
    return () => {
      if (useAppStore.getState().aiSpeakingId === showroomSpeechId) {
        stopAiVoiceSpeech();
        useAppStore.getState().setAiSpeakingId(null);
      }
    };
  }, [showroomSpeechId]);

  const speakShowroomReply = (text: string) => {
    speakVietnameseAiVoice(showroomSpeechId, {
      text,
      onStart: () => setAiSpeakingId(showroomSpeechId),
      onEnd: () => {
        if (useAppStore.getState().aiSpeakingId === showroomSpeechId) {
          setAiSpeakingId(null);
        }
      },
      onError: () => {
        if (useAppStore.getState().aiSpeakingId === showroomSpeechId) {
          setAiSpeakingId(null);
        }
      },
    });
  };

  if (!showroom) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          iconName="storefront-outline"
          title="Không tìm thấy showroom"
          description="Quay lại Trang chủ để khám phá hệ thống 14 showroom 3D trên toàn quốc."
          ctaLabel="Về trang chủ"
          onCtaPress={() => router.replace('/(tabs)')}
        />
      </View>
    );
  }

  const isHot = showroom.type === 'hot';
  const primaryBookingVehicleId = highlight ?? showroom.featuredVehicleId;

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
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/(tabs)')
          }
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          style={styles.iconBtn}
        >
          <Ionicons name="arrow-back" size={21} color={COLORS.textPrimary} />
        </Pressable>
        <View style={styles.topCenter}>
          <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
            {showroom.name}
          </Text>
          <Text numberOfLines={1} style={TYPOGRAPHY.caption}>
            Đại sảnh Showroom 3D · {showroom.district}, {showroom.city}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setFocusedShowroomId(showroom.id);
            router.push('/(tabs)/map');
          }}
          accessibilityRole="button"
          accessibilityLabel="Xem showroom này trên bản đồ"
          style={styles.iconBtn}
        >
          <Ionicons name="map-outline" size={20} color={COLORS.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: SIZES.primaryButton + SPACING.xl * 2 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.maxContainer}>
        {/* Interactive 360° Panorama Real Showroom Floor */}
        <ShowroomPanorama360
          showroom={showroom}
          panoramaSource={PHOTO_ASSETS[showroom.panoramaKey]}
          vehiclesById={vehiclesById}
          vehiclePhotoMap={vehiclePhotoMap}
          initialHighlightVehicleId={highlight}
          onInspectVehicle={(vehId) => router.push(`/vehicle/${vehId}`)}
          onBookVehicle={(vehId) => requestBooking(vehId)}
        />

        {/* Showroom Header Info */}
        <Card style={styles.headerCard}>
          <View style={styles.badgesRow}>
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
              tone="neutral"
              iconName="star"
              label={`${showroom.rating.toFixed(1)} · ${formatDistanceKm(showroom.distanceKm)}`}
            />
            <Badge
              tone="ev"
              iconName="car-sport"
              label={`${showroomVehicles.length} XE TRƯNG BÀY`}
            />
          </View>
          <Text style={TYPOGRAPHY.sectionTitle}>{showroom.name}</Text>
          <Text style={TYPOGRAPHY.bodyText}>{showroom.address}</Text>
        </Card>

        {/* AI Receptionist Interactive Block */}
        <Card style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <View style={styles.aiAvatarWrap}>
              <Image
                source={BRAND_ASSETS.aiConciergeAvatar}
                style={styles.aiAvatarImg}
                resizeMode="contain"
              />
              <View style={styles.aiOnlineDot} />
            </View>
            <View style={styles.aiHeaderText}>
              <Text style={TYPOGRAPHY.microTag}>NHÂN VIÊN AI TẠI SẢNH · 24/7</Text>
              <Text style={TYPOGRAPHY.cardTitle}>
                Minh Anh — lễ tân AI đồng hành cùng bạn 24/7
              </Text>
            </View>
          </View>
          <Text style={TYPOGRAPHY.bodyText}>{aiReply}</Text>
          <View style={styles.aiChips}>
            <Chip
              label={isShowroomSpeaking ? 'Dừng đọc' : 'Nghe lễ tân nói'}
              iconName={isShowroomSpeaking ? 'stop-circle-outline' : 'volume-high-outline'}
              selected={isShowroomSpeaking}
              onPress={() => {
                if (isShowroomSpeaking) {
                  stopAiVoiceSpeech();
                  setAiSpeakingId(null);
                } else {
                  speakShowroomReply(aiReply);
                }
              }}
            />
            <Chip
              label="Giờ mở cửa sảnh?"
              onPress={() => {
                const reply = `${showroom.name} đón khách tham quan trực tiếp & tư vấn đặt lịch hằng ngày từ 08:30–20:00 tại ${showroom.district}, ${showroom.city}.`;
                setAiReply(reply);
                speakShowroomReply(reply);
              }}
            />
            <Chip
              label="Có những xe nào tại sảnh?"
              onPress={() => {
                const reply = `Hiện tại sảnh đang trưng bày ${showroomVehicles.map((v) => v.name).join(', ')} — tất cả đều sẵn sàng cho bạn xem thực tế và lái thử.`;
                setAiReply(reply);
                speakShowroomReply(reply);
              }}
            />
            <Chip
              label="Mở trò chuyện AI"
              iconName="chatbubble-ellipses-outline"
              selected
              onPress={() => openAiConcierge({ contextLabel: showroom.name })}
            />
          </View>
        </Card>

        {/* Showroom Floor Vehicles */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={TYPOGRAPHY.sectionTitle}>
              Các xe đang trưng bày trong sảnh ({showroomVehicles.length})
            </Text>
            <Text style={TYPOGRAPHY.caption}>Chạm để soi thông số & kích thước</Text>
          </View>
          <View style={styles.vehiclesList}>
            {showroomVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                saved={savedVehicleIds.includes(vehicle.id)}
                onToggleSave={() => toggleSaveVehicle(vehicle.id)}
                onPress={() => router.push(`/vehicle/${vehicle.id}`)}
              />
            ))}
          </View>
        </View>

        <Text style={[TYPOGRAPHY.caption, styles.footerNote]}>
          Dữ liệu mẫu · Khám phá ngay trên trình duyệt — Không cần cài đặt ứng dụng.
        </Text>
        </View>
      </ScrollView>

      {/* Sticky Showroom Booking CTA Bar */}
      <View
        style={[
          styles.ctaBar,
          { paddingBottom: Math.max(insets.bottom, SPACING.md) },
        ]}
      >
        <View style={styles.ctaInfoCol}>
          <Text style={TYPOGRAPHY.caption}>
            {showroom.district} · {showroom.city}
          </Text>
          <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
            Hẹn xem trực tiếp tại sảnh
          </Text>
        </View>
        <Button
          label="Đặt lịch tư vấn"
          onPress={() => requestBooking(primaryBookingVehicleId, showroom.id)}
          iconName="calendar-outline"
          style={styles.ctaBtn}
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
  topCenter: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    padding: SPACING.screenPadding,
    alignItems: 'center',
  },
  maxContainer: {
    width: '100%',
    maxWidth: 1120,
    gap: SPACING.sectionGap,
  },
  headerCard: {
    gap: SPACING.xs + 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  aiCard: {
    backgroundColor: COLORS.tealSoft,
    borderColor: COLORS.teal,
    gap: SPACING.sm,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  aiAvatarWrap: {
    width: SIZES.iconButton + 4,
    height: SIZES.iconButton + 4,
    position: 'relative',
  },
  aiAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.viewerStudioBg,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  aiOnlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: SIZES.dotMd - 2,
    height: SIZES.dotMd - 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  aiHeaderText: {
    flex: 1,
  },
  aiChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  section: {
    gap: SPACING.sm + 2,
  },
  sectionHeader: {
    gap: 2,
  },
  vehiclesList: {
    gap: SPACING.md,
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
  ctaInfoCol: {
    flex: 1,
    gap: 2,
  },
  ctaBtn: {
    flex: 1.15,
  },
});
