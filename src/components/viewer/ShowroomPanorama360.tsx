import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Showroom, Vehicle } from '../../types/models';
import { formatDegrees, formatVnd } from '../../utils/format';
import { Button } from '../ui';
import { Viewer360 } from './Viewer360';

interface ShowroomPanorama360Props {
  showroom: Showroom;
  panoramaSource: ImageSourcePropType;
  vehiclesById: Record<string, Vehicle>;
  vehiclePhotoMap: Record<string, ImageSourcePropType>;
  initialHighlightVehicleId?: string;
  onInspectVehicle: (vehicleId: string) => void;
  onBookVehicle: (vehicleId: string) => void;
}

type ShowroomViewMode = 'walkthrough' | 'vehicle-orbit';

interface RealFloorStop {
  id: string;
  label: string;
  yawDeg: number;
  zoom: number;
  pitchY: number;
  floorXPct: number;
  floorYPct: number;
  roomPhotoKey?: 'showroomHallMain' | 'showroomEvPanorama' | 'showroomMotoHall';
}

const REAL_SHOWROOM_STOPS: RealFloorStop[] = [
  {
    id: 'stop-main-hall',
    label: 'Toàn cảnh Đại sảnh',
    yawDeg: 180,
    zoom: 1.0,
    pitchY: 0,
    floorXPct: 50,
    floorYPct: 82,
  },
  {
    id: 'stop-front-row',
    label: 'Dãy xe Trung tâm',
    yawDeg: 205,
    zoom: 1.42,
    pitchY: -18,
    floorXPct: 62,
    floorYPct: 72,
  },
  {
    id: 'stop-lounge',
    label: 'Khu Sofa Tiếp khách',
    yawDeg: 118,
    zoom: 1.38,
    pitchY: -22,
    floorXPct: 26,
    floorYPct: 76,
  },
  {
    id: 'stop-ev-wing',
    label: 'Cánh trưng bày EV & SUV',
    yawDeg: 258,
    zoom: 1.12,
    pitchY: 0,
    floorXPct: 80,
    floorYPct: 66,
    roomPhotoKey: 'showroomEvPanorama',
  },
  {
    id: 'stop-reception',
    label: 'Khu Xe máy & Quầy Lễ tân',
    yawDeg: 180,
    zoom: 1.05,
    pitchY: 0,
    floorXPct: 16,
    floorYPct: 62,
    roomPhotoKey: 'showroomMotoHall',
  },
];

// Generously spaced coordinates along the panoramic strip so car badges never overlap
const CAR_BAY_SPOTS: Array<{ yawDeg: number; yPct: number }> = [
  { yawDeg: 146, yPct: 54 },
  { yawDeg: 222, yPct: 62 },
  { yawDeg: 296, yPct: 48 },
  { yawDeg: 72, yPct: 52 },
];

export const ShowroomPanorama360: React.FC<ShowroomPanorama360Props> = ({
  showroom,
  panoramaSource,
  vehiclesById,
  vehiclePhotoMap,
  initialHighlightVehicleId,
  onInspectVehicle,
  onBookVehicle,
}) => {
  const { width: winWidth } = useWindowDimensions();
  const isWide = winWidth >= 768;

  const [viewportWidth, setViewportWidth] = useState(410);
  // Generous 1.85x panoramic aspect width so ceiling + floor + full car rows stay wide & uncramped!
  const stripWidth = Math.max(Math.round(viewportWidth * 1.85), 760);

  const [viewMode, setViewMode] = useState<ShowroomViewMode>('walkthrough');
  const [activeStopId, setActiveStopId] = useState<string>('stop-main-hall');
  const [activeRoomPhoto, setActiveRoomPhoto] =
    useState<ImageSourcePropType>(panoramaSource);
  const [focusedVehicleId, setFocusedVehicleId] = useState<string>(
    initialHighlightVehicleId ?? showroom.featuredVehicleId
  );
  const [selectedFloorVehicleId, setSelectedFloorVehicleId] = useState<
    string | null
  >(initialHighlightVehicleId ?? null);
  const [displayDeg, setDisplayDeg] = useState(180);
  const [fullscreen, setFullscreen] = useState(false);

  const yaw = useSharedValue(180);
  const pitchY = useSharedValue(0);
  const hallZoom = useSharedValue(1.0);

  const savedYaw = useSharedValue(180);
  const savedPitch = useSharedValue(0);
  const savedZoom = useSharedValue(1.0);

  useEffect(() => {
    setActiveRoomPhoto(panoramaSource);
  }, [panoramaSource, showroom.id]);

  useAnimatedReaction(
    () => Math.round(((yaw.value % 360) + 360) % 360),
    (curr, prev) => {
      if (curr !== prev) runOnJS(setDisplayDeg)(curr);
    },
    [yaw]
  );

  const springCfg = { damping: 22, stiffness: 155 };

  const flyInShowroom = (
    targetYaw: number,
    targetZoom = 1.0,
    targetPitch = 0
  ) => {
    const currentNorm = ((yaw.value % 360) + 360) % 360;
    let delta = targetYaw - currentNorm;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    yaw.value = withSpring(yaw.value + delta, springCfg);
    hallZoom.value = withSpring(
      Math.max(0.95, Math.min(3.4, targetZoom)),
      springCfg
    );
    pitchY.value = withSpring(
      Math.max(-90, Math.min(90, targetPitch)),
      springCfg
    );
  };

  const handleWalkToStop = (stop: RealFloorStop) => {
    setViewMode('walkthrough');
    setActiveStopId(stop.id);
    setSelectedFloorVehicleId(null);
    if (stop.roomPhotoKey) {
      setActiveRoomPhoto(PHOTO_ASSETS[stop.roomPhotoKey]);
    } else {
      setActiveRoomPhoto(panoramaSource);
    }
    flyInShowroom(stop.yawDeg, stop.zoom, stop.pitchY);
  };

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onStart(() => {
          savedYaw.value = yaw.value;
          savedPitch.value = pitchY.value;
        })
        .onUpdate((e) => {
          const degPerPx = 360 / (stripWidth * hallZoom.value);
          yaw.value = savedYaw.value - e.translationX * degPerPx;
          pitchY.value = Math.max(
            -95,
            Math.min(95, savedPitch.value + e.translationY * 0.65)
          );
        })
        .onEnd((e) => {
          const degPerPx = 360 / (stripWidth * hallZoom.value);
          yaw.value = withDecay({
            velocity: -e.velocityX * degPerPx * 0.65,
            deceleration: 0.993,
          });
          pitchY.value = withDecay({
            velocity: e.velocityY * 0.35,
            deceleration: 0.99,
            clamp: [-95, 95],
          });
        }),
    [hallZoom, pitchY, savedPitch, savedYaw, stripWidth, yaw]
  );

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .onStart(() => {
          savedZoom.value = hallZoom.value;
        })
        .onUpdate((e) => {
          hallZoom.value = Math.max(
            0.95,
            Math.min(3.4, savedZoom.value * e.scale)
          );
        }),
    [hallZoom, savedZoom]
  );

  const composedGesture = useMemo(
    () => Gesture.Simultaneous(panGesture, pinchGesture),
    [panGesture, pinchGesture]
  );

  // Seamless 3-Tile Panoramic Wraparound + Vertical Pitch + Smooth Zoom
  const panoTrackStyle = useAnimatedStyle(() => {
    const norm = ((yaw.value % 360) + 360) % 360;
    const centerOffset = viewportWidth / 2;
    const x = -stripWidth - (norm / 360) * stripWidth + centerOffset;
    return {
      transform: [
        { translateX: x },
        { translateY: pitchY.value },
        { scale: hallZoom.value },
      ],
    };
  });

  const webHostRef = useRef<React.ComponentRef<typeof View>>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const node = webHostRef.current as unknown as HTMLElement | null;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      if (viewMode !== 'walkthrough') return;
      e.preventDefault();
      const next = Math.max(
        0.95,
        Math.min(3.4, hallZoom.value - e.deltaY * 0.002)
      );
      hallZoom.value = withSpring(next, { damping: 24, stiffness: 200 });
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [hallZoom, viewMode, fullscreen]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setViewportWidth(w);
  };

  const showroomVehicles = useMemo(
    () =>
      showroom.vehicleIds
        .map((id) => vehiclesById[id])
        .filter((v): v is Vehicle => Boolean(v)),
    [showroom.vehicleIds, vehiclesById]
  );

  const focusedVehicle =
    vehiclesById[focusedVehicleId] ?? showroomVehicles[0];
  const selectedFloorVehicle = selectedFloorVehicleId
    ? vehiclesById[selectedFloorVehicleId]
    : undefined;

  const enterVehicle3DMode = (vehId: string) => {
    setFocusedVehicleId(vehId);
    setViewMode('vehicle-orbit');
  };

  if (viewMode === 'vehicle-orbit' && focusedVehicle) {
    return (
      <View style={styles.wrapper}>
        <Viewer360
          vehicle={focusedVehicle}
          embeddedInShowroom
          onBackToShowroomWalk={() => setViewMode('walkthrough')}
        />
        {/* Quick switcher between other cars parked in this same showroom */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.waypointsBar}
        >
          {showroomVehicles.map((veh) => {
            const active = veh.id === focusedVehicle.id;
            return (
              <Pressable
                key={veh.id}
                onPress={() => setFocusedVehicleId(veh.id)}
                accessibilityRole="button"
                accessibilityLabel={`Chuyển sang xe ${veh.name} trong cùng showroom`}
                style={[styles.wpPill, active && styles.wpPillActive]}
              >
                <Image
                  source={vehiclePhotoMap[veh.id]}
                  style={styles.miniCarDot}
                  resizeMode="contain"
                />
                <Text
                  style={[
                    TYPOGRAPHY.caption,
                    styles.wpText,
                    { color: active ? COLORS.onPrimary : COLORS.textPrimary },
                  ]}
                >
                  {veh.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  const renderRealHallWalkthrough = (inModal: boolean) => (
    <View
      ref={webHostRef}
      onLayout={handleLayout}
      style={[
        styles.viewport,
        inModal
          ? styles.viewportFullscreen
          : {
              height: isWide
                ? SIZES.panoramaHeightExpanded
                : SIZES.panoramaHeight,
            },
      ]}
      accessible
      accessibilityLabel={`Không gian thực tế Showroom 3D ${showroom.name}, góc nhìn ${formatDegrees(displayDeg)}. Kéo để đi dạo 360 độ, cuộn hoặc chụm để zoom.`}
    >
      <GestureDetector gesture={composedGesture}>
        <View style={styles.gestureStage}>
          {/* 3-Tile Seamless Panoramic Real Showroom Photography (Alternating mirror eliminates hard seam!) */}
          <Animated.View
            style={[
              styles.panoTrack,
              { width: stripWidth * 3 },
              panoTrackStyle,
            ]}
          >
            {[0, 1, 2].map((tileIdx) => (
              <View
                key={`tile-${tileIdx}`}
                style={[styles.panoTile, { width: stripWidth }]}
              >
                <Image
                  source={activeRoomPhoto}
                  style={[
                    styles.panoImage,
                    tileIdx === 0 || tileIdx === 2 ? styles.mirroredTile : undefined,
                  ]}
                  resizeMode="cover"
                />

                {/* Interactive Real-Photo Vehicle Pins right on the Showroom Floor */}
                {tileIdx === 1 &&
                  showroomVehicles.map((veh, vIdx) => {
                    const spot = CAR_BAY_SPOTS[vIdx % CAR_BAY_SPOTS.length];
                    const isSelected = selectedFloorVehicleId === veh.id;
                    return (
                      <Pressable
                        key={`car-pin-${veh.id}`}
                        onPress={() => {
                          setSelectedFloorVehicleId(veh.id);
                          setFocusedVehicleId(veh.id);
                          flyInShowroom(spot.yawDeg, 1.32, -8);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Xe trưng bày trong sảnh: ${veh.name}`}
                        style={[
                          styles.carHotspotAnchor,
                          {
                            left: (spot.yawDeg / 360) * stripWidth,
                            top: `${spot.yPct}%`,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.carHotspotCard,
                            isSelected && styles.carHotspotCardActive,
                          ]}
                        >
                          <Image
                            source={vehiclePhotoMap[veh.id]}
                            style={styles.carPinThumb}
                            resizeMode="contain"
                          />
                          <View style={styles.carPinTextCol}>
                            <Text
                              numberOfLines={1}
                              style={[TYPOGRAPHY.caption, styles.carPinName]}
                            >
                              {veh.name}
                            </Text>
                            <Text
                              numberOfLines={1}
                              style={[TYPOGRAPHY.microTag, styles.carPinSub]}
                            >
                              Xoay 3D ›
                            </Text>
                          </View>
                        </View>
                        <View style={styles.hotspotStem} />
                        <View style={styles.floorPodiumRing} />
                      </Pressable>
                    );
                  })}

                {/* Click-to-Walk Floor Rings ("Bước vào Showroom") */}
                {tileIdx === 1 &&
                  REAL_SHOWROOM_STOPS.slice(0, 4).map((stop) => {
                    const isHere = activeStopId === stop.id;
                    return (
                      <Pressable
                        key={`floor-stop-${stop.id}`}
                        onPress={() => handleWalkToStop(stop)}
                        accessibilityRole="button"
                        accessibilityLabel={`Bước tới ${stop.label}`}
                        style={[
                          styles.walkRingAnchor,
                          {
                            left: (stop.yawDeg / 360) * stripWidth,
                            top: `${stop.floorYPct}%`,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.walkRingOuter,
                            isHere && styles.walkRingOuterActive,
                          ]}
                        >
                          <Ionicons
                            name="footsteps"
                            size={12}
                            color={COLORS.onPrimary}
                          />
                        </View>
                      </Pressable>
                    );
                  })}
              </View>
            ))}
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Top Minimal Floating Glass HUD (Leaves 92% of real showroom image completely open!) */}
      <View pointerEvents="box-none" style={styles.topHud}>
        <View style={styles.modeSwitchPill}>
          <Pressable
            onPress={() => setViewMode('walkthrough')}
            accessibilityRole="button"
            accessibilityLabel="Chế độ Đi dạo trong Showroom"
            style={[styles.modeSegment, styles.modeSegmentActive]}
          >
            <Ionicons name="walk-outline" size={15} color={COLORS.onPrimary} />
            <Text style={[TYPOGRAPHY.caption, styles.modeText]}>
              Đi dạo Showroom
            </Text>
          </Pressable>

          <Pressable
            onPress={() => enterVehicle3DMode(focusedVehicleId)}
            accessibilityRole="button"
            accessibilityLabel="Chuyển sang Xoay 3D chi tiết xe"
            style={styles.modeSegment}
          >
            <Ionicons name="cube-outline" size={15} color={COLORS.onPrimary} />
            <Text style={[TYPOGRAPHY.caption, styles.modeText]}>
              Xoay 3D xe
            </Text>
          </Pressable>
        </View>

        <View style={styles.topRightTools}>
          <View style={styles.compassPill}>
            <Ionicons name="compass-outline" size={14} color={COLORS.teal} />
            <Text style={[TYPOGRAPHY.caption, styles.compassText]}>
              {formatDegrees(displayDeg)}
            </Text>
          </View>
          <Pressable
            onPress={() => setFullscreen(!inModal)}
            accessibilityRole="button"
            accessibilityLabel={
              inModal ? 'Thu nhỏ Showroom' : 'Mở rộng Showroom toàn màn hình'
            }
            style={styles.hudIconBtn}
          >
            <Ionicons
              name={inModal ? 'contract-outline' : 'expand-outline'}
              size={18}
              color={COLORS.onPrimary}
            />
          </Pressable>
        </View>
      </View>

      {/* Right-Side Zoom +/- & Reset */}
      <View pointerEvents="box-none" style={styles.zoomCol}>
        <Pressable
          onPress={() =>
            flyInShowroom(displayDeg, Math.min(3.4, hallZoom.value + 0.45), pitchY.value)
          }
          accessibilityRole="button"
          accessibilityLabel="Phóng to sảnh showroom"
          style={styles.hudIconBtn}
        >
          <Ionicons name="add" size={19} color={COLORS.onPrimary} />
        </Pressable>
        <Pressable
          onPress={() =>
            flyInShowroom(displayDeg, Math.max(0.95, hallZoom.value - 0.45), 0)
          }
          accessibilityRole="button"
          accessibilityLabel="Thu nhỏ toàn cảnh sảnh"
          style={styles.hudIconBtn}
        >
          <Ionicons name="remove" size={19} color={COLORS.onPrimary} />
        </Pressable>
        <Pressable
          onPress={() => handleWalkToStop(REAL_SHOWROOM_STOPS[0])}
          accessibilityRole="button"
          accessibilityLabel="Đặt lại góc nhìn đại sảnh"
          style={styles.hudIconBtn}
        >
          <Ionicons name="refresh-outline" size={17} color={COLORS.teal} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {renderRealHallWalkthrough(false)}

      {/* Selected Vehicle Card (Rendered cleanly BELOW the showroom viewport so it never blocks the hall!) */}
      {selectedFloorVehicle && (
        <View style={styles.selectedVehBar}>
          <Image
            source={vehiclePhotoMap[selectedFloorVehicle.id]}
            style={styles.selectedVehThumb}
            resizeMode="cover"
          />
          <View style={styles.selectedVehInfo}>
            <Text style={[TYPOGRAPHY.microTag, styles.selectedMicro]}>
              ĐANG ĐỨNG CẠNH XE TRONG SẢNH
            </Text>
            <Text numberOfLines={1} style={TYPOGRAPHY.cardTitle}>
              {selectedFloorVehicle.name}
            </Text>
            <Text style={[TYPOGRAPHY.price, styles.selectedPrice]}>
              {formatVnd(selectedFloorVehicle.priceVnd)}
            </Text>
          </View>
          <View style={styles.selectedActions}>
            <Button
              label="Xoay 3D xe"
              variant="primary"
              compact
              iconName="cube-outline"
              onPress={() => enterVehicle3DMode(selectedFloorVehicle.id)}
            />
            <View style={styles.subLinksRow}>
              <Pressable
                onPress={() => onInspectVehicle(selectedFloorVehicle.id)}
                accessibilityRole="button"
                accessibilityLabel="Xem bảng thông số chi tiết"
              >
                <Text style={[TYPOGRAPHY.caption, styles.subLinkText]}>
                  Thông số ›
                </Text>
              </Pressable>
              <Pressable
                onPress={() => onBookVehicle(selectedFloorVehicle.id)}
                accessibilityRole="button"
                accessibilityLabel="Đặt lịch tư vấn"
              >
                <Text style={[TYPOGRAPHY.caption, styles.subLinkBook]}>
                  Đặt lịch ›
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Walkthrough Room / Standing Spot Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.waypointsBar}
      >
        {REAL_SHOWROOM_STOPS.map((stop) => {
          const active = activeStopId === stop.id;
          return (
            <Pressable
              key={stop.id}
              onPress={() => handleWalkToStop(stop)}
              accessibilityRole="button"
              accessibilityLabel={`Bước tới ${stop.label}`}
              accessibilityState={{ selected: active }}
              style={[styles.wpPill, active && styles.wpPillActive]}
            >
              <Ionicons
                name="footsteps-outline"
                size={14}
                color={active ? COLORS.onPrimary : COLORS.primary}
              />
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  styles.wpText,
                  { color: active ? COLORS.onPrimary : COLORS.textPrimary },
                ]}
              >
                {stop.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {fullscreen && (
        <Modal
          visible={fullscreen}
          animationType="fade"
          onRequestClose={() => setFullscreen(false)}
          statusBarTranslucent
        >
          <View style={styles.modalRoot}>{renderRealHallWalkthrough(true)}</View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.sm + 2,
  },
  viewport: {
    borderRadius: RADIUS.viewport3D,
    overflow: 'hidden',
    backgroundColor: COLORS.viewport3DBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.neonTeal,
    ...SHADOWS.hudStyle,
  },
  viewportFullscreen: {
    flex: 1,
    borderRadius: 0,
    borderWidth: 0,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: COLORS.viewport3DBg,
  },
  gestureStage: {
    flex: 1,
  },
  panoTrack: {
    height: '100%',
    flexDirection: 'row',
  },
  panoTile: {
    height: '100%',
    position: 'relative',
  },
  panoImage: {
    width: '100%',
    height: '100%',
  },
  mirroredTile: {
    transform: [{ scaleX: -1 }],
  },
  carHotspotAnchor: {
    position: 'absolute',
    marginLeft: -72,
    marginTop: -28,
    alignItems: 'center',
  },
  carHotspotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: COLORS.glassDarkBg,
    borderRadius: RADIUS.pill,
    paddingLeft: 4,
    paddingRight: SPACING.sm + 3,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderColor: COLORS.mapDotBorder,
    ...SHADOWS.hudStyle,
  },
  carHotspotCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accentLight,
    transform: [{ scale: 1.07 }],
  },
  carPinThumb: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.mapDotBorder,
  },
  carPinTextCol: {
    maxWidth: 118,
  },
  carPinName: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  carPinSub: {
    color: COLORS.teal,
    textTransform: 'none',
    letterSpacing: 0,
  },
  hotspotStem: {
    width: 2,
    height: 10,
    backgroundColor: COLORS.mapDotBorder,
  },
  floorPodiumRing: {
    width: 20,
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.teal,
    borderWidth: 1,
    borderColor: COLORS.mapDotBorder,
  },
  walkRingAnchor: {
    position: 'absolute',
    marginLeft: -22,
    marginTop: -22,
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walkRingOuter: {
    width: 32,
    height: 18,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: 2,
    borderColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walkRingOuterActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.mapDotBorder,
  },
  topHud: {
    position: 'absolute',
    top: SPACING.sm + 4,
    left: SPACING.sm + 4,
    right: SPACING.sm + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  modeSwitchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glassDarkBg,
    borderRadius: RADIUS.pill,
    padding: 3,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
  },
  modeSegment: {
    height: SIZES.chip - 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm + 3,
    borderRadius: RADIUS.pill,
  },
  modeSegmentActive: {
    backgroundColor: COLORS.primary,
  },
  modeText: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  topRightTools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  compassPill: {
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 2,
  },
  compassText: {
    color: COLORS.onPrimary,
    fontVariant: ['tabular-nums'],
    fontWeight: '700',
  },
  hudIconBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomCol: {
    position: 'absolute',
    right: SPACING.sm + 4,
    bottom: SPACING.md,
    gap: SPACING.xs + 2,
  },
  selectedVehBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 4,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    ...SHADOWS.cardStyle,
  },
  selectedVehThumb: {
    width: 82,
    height: 58,
    borderRadius: RADIUS.buttonSmall,
    backgroundColor: COLORS.viewport3DBg,
  },
  selectedVehInfo: {
    flex: 1,
    gap: 1,
  },
  selectedMicro: {
    color: COLORS.tealDeep,
  },
  selectedPrice: {
    color: COLORS.primary,
  },
  selectedActions: {
    alignItems: 'flex-end',
    gap: SPACING.xs,
  },
  subLinksRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  subLinkText: {
    color: COLORS.tealDeep,
    fontWeight: '700',
  },
  subLinkBook: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  waypointsBar: {
    gap: SPACING.sm,
    paddingVertical: 2,
  },
  wpPill: {
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.md - 2,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
  },
  wpPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  wpText: {
    fontWeight: '600',
  },
  miniCarDot: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.pill,
  },
});
