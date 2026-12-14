import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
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
import { PHOTO_ASSETS, SHOWROOM_STAGE_HD } from '../../data/photoAssets';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import {
  CameraPresetId,
  Vehicle,
  VehiclePaintOption,
  VehiclePartHotspot3D,
} from '../../types/models';
import { formatDegrees, formatVnd } from '../../utils/format';
import {
  computeFittedStageFrame,
  computePanForFocusPoint,
  getHotspotStageAnchor,
  getPresetCameraTarget,
  getStagePanLimits,
  getVehicleMediaProfile,
  getViewerViewportHeight,
  VIEWER_CAMERA_PRESETS,
  VIEWER_STUDIO_THEME,
  VIEWER_ZOOM_LIMITS,
  ViewerStageBounds,
} from './viewerStageConfig';

export interface Viewer360Frame {
  index: number;
  angleDeg: number;
  uri?: string;
}

export interface Model3DAdapter {
  type:
    | 'real-photo-3d'
    | 'procedural-three-3d'
    | 'image-sequence'
    | 'expo-gl'
    | 'model-viewer-webview';
  modelUrl?: string;
  onModelReady?: () => void;
}

interface Viewer360Props {
  vehicle: Vehicle;
  frames?: Viewer360Frame[];
  adapter?: Model3DAdapter;
  embeddedInShowroom?: boolean;
  onBackToShowroomWalk?: () => void;
  onPriceChange?: (effectivePriceVnd: number, paint: VehiclePaintOption) => void;
}

export function buildVehicleFrames(count: number): Viewer360Frame[] {
  const safeCount = Math.max(12, count);
  return Array.from({ length: safeCount }, (_, index) => ({
    index,
    angleDeg: Math.round((index / safeCount) * 360),
  }));
}

const SPRING_CONFIG = { damping: 22, stiffness: 165 };

export const Viewer360: React.FC<Viewer360Props> = ({
  vehicle,
  embeddedInShowroom = false,
  onBackToShowroomWalk,
  onPriceChange,
}) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const isWide = winWidth >= 768;
  const inlineViewportHeight = getViewerViewportHeight(winWidth);

  const selectedPaintId = useAppStore(
    (s) => s.selectedPaintByVehicle[vehicle.id]
  );
  const setVehiclePaint = useAppStore((s) => s.setVehiclePaint);

  const activePaint: VehiclePaintOption = useMemo(() => {
    const found = vehicle.paintOptions.find((p) => p.id === selectedPaintId);
    return found ?? vehicle.paintOptions[0];
  }, [selectedPaintId, vehicle.paintOptions]);

  const isDefaultPaint = activePaint.id === vehicle.paintOptions[0]?.id;
  const activeColorHex = COLORS[activePaint.colorToken] ?? COLORS.carPearl;

  const vehiclePhoto = PHOTO_ASSETS[vehicle.photoKey];
  const mediaProfile = useMemo(
    () => getVehicleMediaProfile(vehicle),
    [vehicle]
  );

  const [inlineStageSize, setInlineStageSize] = useState<ViewerStageBounds>({
    width: Math.max(320, Math.min(winWidth - SPACING.screenPadding * 2, 1048)),
    height: inlineViewportHeight,
  });
  const [modalStageSize, setModalStageSize] = useState<ViewerStageBounds>({
    width: Math.max(320, winWidth),
    height: Math.max(480, winHeight),
  });

  const [interactionMode, setInteractionMode] = useState<'orbit' | 'pan'>('orbit');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [showHotspots, setShowHotspots] = useState(true);
  const [selectedHotspot, setSelectedHotspot] =
    useState<VehiclePartHotspot3D | null>(null);
  const [displayDeg, setDisplayDeg] = useState(0);
  const [displayZoomPct, setDisplayZoomPct] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);

  const activeContainerBounds = fullscreen ? modalStageSize : inlineStageSize;
  const inlineStageFrame = useMemo(
    () => computeFittedStageFrame(vehicle, inlineStageSize),
    [vehicle, inlineStageSize]
  );
  const modalStageFrame = useMemo(
    () => computeFittedStageFrame(vehicle, modalStageSize),
    [vehicle, modalStageSize]
  );
  const activeStageFrame = fullscreen ? modalStageFrame : inlineStageFrame;

  // Smooth Shared Values for 360° Orbit, Tilt, Deep Zoom, and Free X/Y Pan
  const yawDeg = useSharedValue(0);
  const pitchDeg = useSharedValue(0);
  const zoomScale = useSharedValue<number>(VIEWER_ZOOM_LIMITS.default);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);

  const savedYaw = useSharedValue(0);
  const savedPitch = useSharedValue(0);
  const savedZoom = useSharedValue<number>(VIEWER_ZOOM_LIMITS.default);
  const savedPanX = useSharedValue(0);
  const savedPanY = useSharedValue(0);

  // Reset camera & hotspot state cleanly whenever the user switches to a different vehicle
  useEffect(() => {
    setActivePreset('overview');
    setInteractionMode('orbit');
    setSelectedHotspot(null);
    yawDeg.value = 0;
    pitchDeg.value = 0;
    zoomScale.value = VIEWER_ZOOM_LIMITS.default;
    panX.value = 0;
    panY.value = 0;
    setDisplayDeg(0);
    setDisplayZoomPct(100);
  }, [panX, panY, pitchDeg, vehicle.id, yawDeg, zoomScale]);

  useEffect(() => {
    onPriceChange?.(vehicle.priceVnd + activePaint.priceDeltaVnd, activePaint);
  }, [activePaint, onPriceChange, vehicle.priceVnd]);

  useAnimatedReaction(
    () => Math.round(((yawDeg.value % 360) + 360) % 360),
    (curr, prev) => {
      if (curr !== prev) runOnJS(setDisplayDeg)(curr);
    },
    [yawDeg]
  );

  useAnimatedReaction(
    () => Math.round(zoomScale.value * 100),
    (curr, prev) => {
      if (curr !== prev) runOnJS(setDisplayZoomPct)(curr);
    },
    [zoomScale]
  );

  const animateCameraTo = (target: {
    zoom?: number;
    panX?: number;
    panY?: number;
    yawDeg?: number;
    pitchDeg?: number;
  }) => {
    if (typeof target.zoom === 'number') {
      zoomScale.value = withSpring(
        Math.max(VIEWER_ZOOM_LIMITS.min, Math.min(VIEWER_ZOOM_LIMITS.max, target.zoom)),
        SPRING_CONFIG
      );
    }
    if (typeof target.panX === 'number') {
      panX.value = withSpring(target.panX, SPRING_CONFIG);
    }
    if (typeof target.panY === 'number') {
      panY.value = withSpring(target.panY, SPRING_CONFIG);
    }
    if (typeof target.yawDeg === 'number') {
      yawDeg.value = withSpring(target.yawDeg, SPRING_CONFIG);
    }
    if (typeof target.pitchDeg === 'number') {
      pitchDeg.value = withSpring(target.pitchDeg, SPRING_CONFIG);
    }
  };

  const handleSelectPreset = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    setSelectedHotspot(null);
    const target = getPresetCameraTarget(
      vehicle,
      presetId,
      activeStageFrame,
      activeContainerBounds
    );
    animateCameraTo(target);
  };

  const handleReset = () => {
    setActivePreset('overview');
    setInteractionMode('orbit');
    setSelectedHotspot(null);
    animateCameraTo({
      zoom: VIEWER_ZOOM_LIMITS.default,
      panX: 0,
      panY: 0,
      yawDeg: 0,
      pitchDeg: 0,
    });
  };

  const handleTapHotspot = (spot: VehiclePartHotspot3D, idx: number) => {
    if (selectedHotspot?.id === spot.id) {
      setSelectedHotspot(null);
      handleReset();
      return;
    }
    setSelectedHotspot(spot);
    setActivePreset(spot.focusPreset);
    const anchor = getHotspotStageAnchor(vehicle, spot, idx);
    const { panX: nextPanX, panY: nextPanY } = computePanForFocusPoint(
      anchor.xPct,
      anchor.yPct,
      anchor.focusZoom,
      activeStageFrame,
      activeContainerBounds,
      -Math.round(activeContainerBounds.height * 0.09)
    );
    animateCameraTo({
      zoom: anchor.focusZoom,
      panX: nextPanX,
      panY: nextPanY,
      yawDeg: 0,
      pitchDeg: 0,
    });
  };

  // Unified Touch / Mouse Gestures (Orbit with Inertia + Free Pan + Pinch Zoom + Double-Tap)
  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onStart(() => {
          savedYaw.value = yawDeg.value;
          savedPitch.value = pitchDeg.value;
          savedPanX.value = panX.value;
          savedPanY.value = panY.value;
        })
        .onUpdate((e) => {
          const isPan =
            interactionMode === 'pan' ||
            e.numberOfPointers >= 2 ||
            zoomScale.value > VIEWER_ZOOM_LIMITS.panAutoThreshold;

          if (isPan) {
            const { maxX, maxY } = getStagePanLimits(
              activeStageFrame,
              activeContainerBounds,
              zoomScale.value
            );
            panX.value = Math.max(
              -maxX,
              Math.min(maxX, savedPanX.value + e.translationX)
            );
            panY.value = Math.max(
              -maxY,
              Math.min(maxY, savedPanY.value + e.translationY)
            );
          } else {
            yawDeg.value = savedYaw.value + e.translationX * 0.52;
            pitchDeg.value = Math.max(
              -10,
              Math.min(10, savedPitch.value - e.translationY * 0.06)
            );
          }
        })
        .onEnd((e) => {
          const isPan =
            interactionMode === 'pan' ||
            zoomScale.value > VIEWER_ZOOM_LIMITS.panAutoThreshold;
          if (isPan) {
            const { maxX, maxY } = getStagePanLimits(
              activeStageFrame,
              activeContainerBounds,
              zoomScale.value
            );
            panX.value = withDecay({
              velocity: e.velocityX * 0.45,
              deceleration: 0.992,
              clamp: [-maxX, maxX],
            });
            panY.value = withDecay({
              velocity: e.velocityY * 0.45,
              deceleration: 0.992,
              clamp: [-maxY, maxY],
            });
          } else {
            yawDeg.value = withDecay({
              velocity: e.velocityX * 0.4,
              deceleration: 0.993,
            });
            pitchDeg.value = withSpring(0, { damping: 18, stiffness: 120 });
          }
        }),
    [
      activeContainerBounds,
      activeStageFrame,
      interactionMode,
      panX,
      panY,
      pitchDeg,
      savedPanX,
      savedPanY,
      savedPitch,
      savedYaw,
      yawDeg,
      zoomScale,
    ]
  );

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .onStart(() => {
          savedZoom.value = zoomScale.value;
        })
        .onUpdate((e) => {
          const next = Math.max(
            VIEWER_ZOOM_LIMITS.min,
            Math.min(VIEWER_ZOOM_LIMITS.max, savedZoom.value * e.scale)
          );
          zoomScale.value = next;
        }),
    [savedZoom, zoomScale]
  );

  const doubleTapGesture = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          if (zoomScale.value > 1.35) {
            zoomScale.value = withSpring(VIEWER_ZOOM_LIMITS.default, SPRING_CONFIG);
            panX.value = withSpring(0, SPRING_CONFIG);
            panY.value = withSpring(0, SPRING_CONFIG);
          } else {
            zoomScale.value = withSpring(
              VIEWER_ZOOM_LIMITS.doubleTapZoom,
              SPRING_CONFIG
            );
          }
        }),
    [panX, panY, zoomScale]
  );

  const composedGesture = useMemo(
    () => Gesture.Simultaneous(panGesture, pinchGesture, doubleTapGesture),
    [doubleTapGesture, panGesture, pinchGesture]
  );

  // Crisp Full-HD Empty Luxury Showroom Stage parallax (clamped so edges never expose gaps!)
  const showroomBackdropStyle = useAnimatedStyle(() => {
    const rad = (yawDeg.value * Math.PI) / 180;
    const maxShiftX = activeContainerBounds.width * 0.055;
    const maxShiftY = activeContainerBounds.height * 0.035;
    const shiftX = Math.max(
      -maxShiftX,
      Math.min(maxShiftX, -Math.sin(rad) * maxShiftX * 0.8 + panX.value * 0.14)
    );
    const shiftY = Math.max(
      -maxShiftY,
      Math.min(maxShiftY, pitchDeg.value * 1.1 + panY.value * 0.1)
    );
    return {
      transform: [
        { scale: 1.16 + (zoomScale.value - 1) * 0.18 },
        { translateX: shiftX },
        { translateY: shiftY },
      ],
    };
  });

  // Transparent Cutout Vehicle Stage Transform:
  // Grounded naturally onto the Full-HD polished marble showroom floor,
  // level at overview (0°), smooth damped 3D orbit when dragged, crisp flat zoom on close-up.
  const floorOffsetY = Math.round(
    activeContainerBounds.height * mediaProfile.floorOffsetPct
  );

  const vehicleStageStyle = useAnimatedStyle(() => {
    const rad = (yawDeg.value * Math.PI) / 180;
    const tiltDamping = Math.max(0, 1 - (zoomScale.value - 1.0) / 1.25);
    const tiltY = Math.sin(rad) * 7.5 * tiltDamping;
    const tiltX = pitchDeg.value * 0.55 * tiltDamping;
    return {
      transform: [
        { perspective: 1200 },
        { translateX: panX.value },
        { translateY: panY.value + floorOffsetY },
        { scale: zoomScale.value * mediaProfile.stageScale },
        { rotateY: `${tiltY}deg` },
        { rotateX: `${tiltX}deg` },
      ],
    };
  });

  const hotspotCounterScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 / Math.max(1, zoomScale.value * 0.92) }],
  }));

  const inlineWebStageRef = useRef<React.ComponentRef<typeof View>>(null);
  const modalWebStageRef = useRef<React.ComponentRef<typeof View>>(null);

  // Smooth Wheel Zoom on Expo Web (both inline viewer and fullscreen modal)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const targetRef = fullscreen ? modalWebStageRef : inlineWebStageRef;
    const node = targetRef.current as unknown as HTMLElement | null;
    if (!node) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = -e.deltaY * 0.0022;
      const next = Math.max(
        VIEWER_ZOOM_LIMITS.min,
        Math.min(VIEWER_ZOOM_LIMITS.max, zoomScale.value + delta)
      );
      zoomScale.value = withSpring(next, { damping: 24, stiffness: 220 });
      if (next <= 1.06) {
        panX.value = withSpring(0, SPRING_CONFIG);
        panY.value = withSpring(0, SPRING_CONFIG);
      }
    };

    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [fullscreen, panX, panY, zoomScale]);

  const handleViewportLayout = (inModal: boolean) => (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    if (inModal) {
      setModalStageSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
    } else {
      setInlineStageSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
    }
  };

  const renderViewport = (inModal: boolean) => {
    const stageFrame = inModal ? modalStageFrame : inlineStageFrame;

    return (
      <View
        ref={inModal ? modalWebStageRef : inlineWebStageRef}
        onLayout={handleViewportLayout(inModal)}
        style={[
          styles.viewport,
          inModal
            ? styles.viewportFullscreen
            : { height: inlineViewportHeight },
        ]}
        accessible
        accessibilityLabel={`Xem xe thực tế 360 độ ${vehicle.name}, góc ${formatDegrees(displayDeg)}, thu phóng ${displayZoomPct}%.`}
      >
        {/* Full-HD Crisp Empty Luxury Showroom Stage Floor (Zero blur, seamless edge-to-edge) */}
        <Animated.Image
          source={SHOWROOM_STAGE_HD}
          style={[styles.showroomStageBackdrop, showroomBackdropStyle]}
          resizeMode="cover"
        />

        {/* Transparent Cutout Vehicle standing seamlessly on the Full-HD Showroom Floor */}
        <GestureDetector gesture={composedGesture}>
          <View style={styles.gestureArena}>
            <Animated.View
              style={[
                styles.vehicleMediaStage,
                { width: stageFrame.width, height: stageFrame.height },
                vehicleStageStyle,
              ]}
            >
              <Image
                source={vehiclePhoto}
                style={styles.realVehicleImage}
                resizeMode={mediaProfile.resizeMode}
              />

              {/* Interactive Vehicle Hotspots locked to exact normalized cutout bounds */}
              {showHotspots &&
                vehicle.hotspots3D.map((spot, idx) => {
                  const anchor = getHotspotStageAnchor(vehicle, spot, idx);
                  const isSelected = selectedHotspot?.id === spot.id;
                  const anchorOffsetLeft =
                    anchor.xPct > 58 ? -58 : anchor.xPct < 32 ? -32 : -46;

                  return (
                    <Animated.View
                      key={spot.id}
                      style={[
                        styles.hotspotAnchor,
                        {
                          left: `${anchor.xPct}%`,
                          top: `${anchor.yPct}%`,
                          marginLeft: anchorOffsetLeft,
                        },
                        hotspotCounterScaleStyle,
                      ]}
                    >
                      <Pressable
                        onPress={() => handleTapHotspot(spot, idx)}
                        accessibilityRole="button"
                        accessibilityLabel={`Điểm chi tiết trên xe: ${spot.label}`}
                        style={[
                          styles.hotspotPin,
                          isSelected && styles.hotspotPinActive,
                        ]}
                      >
                        <View style={styles.hotspotDot} />
                        <Text
                          numberOfLines={1}
                          style={[TYPOGRAPHY.microTag, styles.hotspotLabel]}
                        >
                          {spot.label}
                        </Text>
                      </Pressable>
                    </Animated.View>
                  );
                })}
            </Animated.View>
          </View>
        </GestureDetector>

        {/* Top Clean Studio Floating HUD */}
        <View pointerEvents="box-none" style={styles.topHud}>
          <View style={styles.leftTools}>
            {embeddedInShowroom && onBackToShowroomWalk && (
              <Pressable
                onPress={onBackToShowroomWalk}
                accessibilityRole="button"
                accessibilityLabel="Quay lại đi dạo trong Showroom"
                style={styles.backToHallPill}
              >
                <Ionicons name="walk-outline" size={15} color={COLORS.onPrimary} />
                <Text style={[TYPOGRAPHY.caption, styles.hudPillTextLight]}>
                  ← Sảnh
                </Text>
              </Pressable>
            )}

            <Pressable
              onPress={() =>
                setInteractionMode((m) => (m === 'orbit' ? 'pan' : 'orbit'))
              }
              accessibilityRole="button"
              accessibilityLabel={
                interactionMode === 'orbit'
                  ? 'Chế độ xoay 360 độ, chạm để chuyển sang kéo dịch chuyển'
                  : 'Chế độ kéo dịch chuyển, chạm để chuyển sang xoay 360 độ'
              }
              style={[
                styles.hudBtnPill,
                interactionMode === 'pan' && styles.hudBtnPillActive,
              ]}
            >
              <Ionicons
                name={interactionMode === 'orbit' ? 'sync-outline' : 'move-outline'}
                size={15}
                color={
                  interactionMode === 'pan'
                    ? COLORS.onAccent
                    : VIEWER_STUDIO_THEME.hudIconColor
                }
              />
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  interactionMode === 'pan'
                    ? styles.hudPillTextLight
                    : styles.hudPillTextDark,
                ]}
              >
                {interactionMode === 'orbit' ? 'Xoay 360°' : 'Kéo Pan'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleReset}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Đặt lại góc nhìn mặc định"
              style={[styles.hudIconBtn, !isWide && styles.hudIconBtnCompact]}
            >
              <Ionicons
                name="refresh-outline"
                size={17}
                color={VIEWER_STUDIO_THEME.hudIconColor}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                setShowHotspots((v) => !v);
                if (showHotspots) setSelectedHotspot(null);
              }}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel="Ẩn hoặc hiện các điểm thông số trên xe"
              style={[
                styles.hudIconBtn,
                !isWide && styles.hudIconBtnCompact,
                showHotspots && styles.hudIconBtnTealActive,
              ]}
            >
              <Ionicons
                name={showHotspots ? 'pricetag' : 'pricetag-outline'}
                size={16}
                color={
                  showHotspots
                    ? COLORS.tealDeep
                    : VIEWER_STUDIO_THEME.hudIconColor
                }
              />
            </Pressable>
          </View>

          <View style={styles.rightTools}>
            <View style={styles.degreePill}>
              <Text style={[TYPOGRAPHY.caption, styles.degreeText]}>
                {formatDegrees(displayDeg)} · {displayZoomPct}%
              </Text>
            </View>
            <Pressable
              onPress={() => setFullscreen(!inModal)}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={
                inModal ? 'Thu nhỏ khung xem xe' : 'Mở rộng toàn màn hình'
              }
              style={[styles.hudIconBtn, !isWide && styles.hudIconBtnCompact]}
            >
              <Ionicons
                name={inModal ? 'contract-outline' : 'expand-outline'}
                size={18}
                color={VIEWER_STUDIO_THEME.hudIconColor}
              />
            </Pressable>
          </View>
        </View>

        {/* Right-Side Zoom +/- Buttons */}
        <View pointerEvents="box-none" style={styles.zoomCol}>
          <Pressable
            onPress={() =>
              animateCameraTo({
                zoom: Math.min(
                  VIEWER_ZOOM_LIMITS.max,
                  zoomScale.value + VIEWER_ZOOM_LIMITS.step
                ),
              })
            }
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Phóng to cận cảnh chi tiết xe"
            style={[styles.hudIconBtn, !isWide && styles.hudIconBtnCompact]}
          >
            <Ionicons
              name="add"
              size={19}
              color={VIEWER_STUDIO_THEME.hudIconColor}
            />
          </Pressable>
          <Pressable
            onPress={() => {
              const next = Math.max(
                VIEWER_ZOOM_LIMITS.min,
                zoomScale.value - VIEWER_ZOOM_LIMITS.step
              );
              animateCameraTo({
                zoom: next,
                ...(next <= 1.08 ? { panX: 0, panY: 0 } : {}),
              });
            }}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel="Thu nhỏ góc nhìn xe"
            style={[styles.hudIconBtn, !isWide && styles.hudIconBtnCompact]}
          >
            <Ionicons
              name="remove"
              size={19}
              color={VIEWER_STUDIO_THEME.hudIconColor}
            />
          </Pressable>
        </View>

        {/* Active Paint Swatch Floating Indicator when non-default finish selected */}
        {!isDefaultPaint && !selectedHotspot && (
          <View pointerEvents="none" style={styles.activePaintBadge}>
            <View
              style={[
                styles.activePaintDot,
                { backgroundColor: activeColorHex },
              ]}
            />
            <Text numberOfLines={1} style={[TYPOGRAPHY.caption, styles.activePaintText]}>
              Màu sơn: {activePaint.name}
            </Text>
          </View>
        )}

        {/* Selected Hotspot Callout Card */}
        {selectedHotspot && (
          <View style={styles.hotspotCallout}>
            <View style={styles.calloutHeader}>
              <View style={styles.calloutTitleWrap}>
                <Text style={[TYPOGRAPHY.microTag, styles.calloutMetric]}>
                  {selectedHotspot.metricValue}
                </Text>
                <Text style={TYPOGRAPHY.cardTitle}>{selectedHotspot.title}</Text>
              </View>
              <Pressable
                onPress={() => setSelectedHotspot(null)}
                accessibilityRole="button"
                accessibilityLabel="Đóng thông tin điểm nhấn"
                style={styles.closeCalloutBtn}
              >
                <Ionicons name="close" size={18} color={COLORS.textSecondary} />
              </Pressable>
            </View>
            <Text style={TYPOGRAPHY.caption}>{selectedHotspot.detail}</Text>
          </View>
        )}

        {/* Bottom Quick Camera Angle Presets */}
        <View pointerEvents="box-none" style={styles.bottomPresetsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetsScroll}
          >
            {VIEWER_CAMERA_PRESETS.map((p) => {
              const active = activePreset === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => handleSelectPreset(p.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Góc camera ${p.label}`}
                  accessibilityState={{ selected: active }}
                  style={[styles.presetPill, active && styles.presetPillActive]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.caption,
                      styles.presetText,
                      active ? styles.presetTextActive : styles.presetTextIdle,
                    ]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.wrapper}>
      {renderViewport(false)}

      {/* Live Paint & Version Selector Bar */}
      <View style={styles.paintBar}>
        <View style={styles.paintHeader}>
          <View style={styles.paintTitleCol}>
            <Text style={TYPOGRAPHY.microTag}>MÀU SƠN & PHIÊN BẢN 3D</Text>
            <Text style={TYPOGRAPHY.cardTitle}>
              {activePaint.name} · {activePaint.versionName}
            </Text>
          </View>
          <Text style={[TYPOGRAPHY.price, styles.paintPrice]}>
            {formatVnd(vehicle.priceVnd + activePaint.priceDeltaVnd)}
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.swatchesRow}
        >
          {vehicle.paintOptions.map((opt) => {
            const selected = opt.id === activePaint.id;
            const swatchColor = COLORS[opt.colorToken] ?? COLORS.carSilver;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setVehiclePaint(vehicle.id, opt.id)}
                accessibilityRole="button"
                accessibilityLabel={`Chọn màu ${opt.name}, phiên bản ${opt.versionName}`}
                accessibilityState={{ selected }}
                style={[styles.swatchPill, selected && styles.swatchPillSelected]}
              >
                <View
                  style={[styles.swatchCircle, { backgroundColor: swatchColor }]}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    TYPOGRAPHY.caption,
                    styles.swatchName,
                    selected && styles.swatchNameSelected,
                  ]}
                >
                  {opt.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {fullscreen && (
        <Modal
          visible={fullscreen}
          animationType="fade"
          onRequestClose={() => setFullscreen(false)}
          statusBarTranslucent
        >
          <View style={styles.modalRoot}>{renderViewport(true)}</View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.sm + 4,
  },
  viewport: {
    borderRadius: RADIUS.viewport3D,
    overflow: 'hidden',
    backgroundColor: VIEWER_STUDIO_THEME.canvasBackground,
    borderWidth: SIZES.hairline,
    borderColor: VIEWER_STUDIO_THEME.borderColor,
    ...SHADOWS.cardStyle,
  },
  viewportFullscreen: {
    flex: 1,
    borderRadius: 0,
    borderWidth: 0,
    backgroundColor: VIEWER_STUDIO_THEME.canvasBackground,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: VIEWER_STUDIO_THEME.canvasBackground,
  },
  showroomStageBackdrop: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  gestureArena: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.transparent,
  },
  vehicleMediaStage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.transparent,
  },
  realVehicleImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.transparent,
  },
  activePaintBadge: {
    position: 'absolute',
    left: SPACING.sm + 4,
    bottom: SIZES.chip + SPACING.md + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    backgroundColor: VIEWER_STUDIO_THEME.hudBackground,
    borderWidth: SIZES.hairline,
    borderColor: VIEWER_STUDIO_THEME.hudBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 1,
    ...SHADOWS.cardStyle,
  },
  activePaintDot: {
    width: SIZES.dotMd - 2,
    height: SIZES.dotMd - 2,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activePaintText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  topHud: {
    position: 'absolute',
    top: SPACING.sm + 4,
    left: SPACING.sm + 4,
    right: SPACING.sm + 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    rowGap: SPACING.xs + 2,
    columnGap: SPACING.xs + 2,
  },
  leftTools: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  rightTools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    marginLeft: 'auto',
  },
  backToHallPill: {
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 4,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.primaryAccent,
    ...SHADOWS.cardStyle,
  },
  hudBtnPill: {
    height: SIZES.chip,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 1,
    backgroundColor: VIEWER_STUDIO_THEME.hudBackground,
    borderWidth: SIZES.hairline,
    borderColor: VIEWER_STUDIO_THEME.hudBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 3,
    ...SHADOWS.cardStyle,
  },
  hudBtnPillActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accentLight,
  },
  hudPillTextDark: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  hudPillTextLight: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },
  hudIconBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    backgroundColor: VIEWER_STUDIO_THEME.hudBackground,
    borderWidth: SIZES.hairline,
    borderColor: VIEWER_STUDIO_THEME.hudBorder,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.cardStyle,
  },
  hudIconBtnCompact: {
    width: SIZES.chip,
    height: SIZES.chip,
  },
  hudIconBtnTealActive: {
    backgroundColor: COLORS.tealSoft,
    borderColor: COLORS.teal,
  },
  degreePill: {
    height: SIZES.chip,
    justifyContent: 'center',
    backgroundColor: VIEWER_STUDIO_THEME.hudBackground,
    borderWidth: SIZES.hairline,
    borderColor: VIEWER_STUDIO_THEME.hudBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm + 3,
    ...SHADOWS.cardStyle,
  },
  degreeText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  zoomCol: {
    position: 'absolute',
    right: SPACING.sm + 4,
    top: '50%',
    marginTop: -42,
    gap: SPACING.xs + 2,
  },
  hotspotAnchor: {
    position: 'absolute',
    marginTop: -15,
  },
  hotspotPin: {
    minHeight: SIZES.chip - 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: VIEWER_STUDIO_THEME.hotspotPinBackground,
    borderWidth: 1.5,
    borderColor: COLORS.teal,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    ...SHADOWS.hudStyle,
  },
  hotspotPinActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.mapDotBorder,
    transform: [{ scale: 1.06 }],
  },
  hotspotDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.teal,
  },
  hotspotLabel: {
    color: COLORS.onPrimary,
    textTransform: 'none',
    letterSpacing: 0.2,
  },
  hotspotCallout: {
    position: 'absolute',
    left: SPACING.sm + 4,
    right: SPACING.sm + 4,
    bottom: SIZES.chip + SPACING.md + 4,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 4,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    gap: 3,
    ...SHADOWS.hudStyle,
  },
  calloutHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  calloutTitleWrap: {
    flex: 1,
    gap: 1,
  },
  calloutMetric: {
    color: COLORS.tealDeep,
  },
  closeCalloutBtn: {
    width: SIZES.chip,
    height: SIZES.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomPresetsWrap: {
    position: 'absolute',
    left: SPACING.sm + 4,
    right: SPACING.sm + 4,
    bottom: SPACING.sm + 4,
  },
  presetsScroll: {
    gap: SPACING.xs + 2,
    paddingHorizontal: 2,
  },
  presetPill: {
    height: SIZES.chip,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md - 2,
    borderRadius: RADIUS.pill,
    backgroundColor: VIEWER_STUDIO_THEME.hudBackground,
    borderWidth: SIZES.hairline,
    borderColor: VIEWER_STUDIO_THEME.hudBorder,
    ...SHADOWS.cardStyle,
  },
  presetPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryAccent,
  },
  presetText: {
    fontWeight: '700',
  },
  presetTextActive: {
    color: COLORS.onPrimary,
  },
  presetTextIdle: {
    color: COLORS.textPrimary,
  },
  paintBar: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm + 2,
    ...SHADOWS.cardStyle,
  },
  paintHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  paintTitleCol: {
    flex: 1,
    gap: 2,
  },
  paintPrice: {
    color: COLORS.primary,
  },
  swatchesRow: {
    gap: SPACING.sm,
  },
  swatchPill: {
    minHeight: SIZES.iconButton,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 3,
    paddingHorizontal: SPACING.sm + 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
  },
  swatchPillSelected: {
    backgroundColor: COLORS.warmCream,
    borderColor: COLORS.accent,
    borderWidth: SIZES.borderWidth,
  },
  swatchCircle: {
    width: 18,
    height: 18,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  swatchName: {
    color: COLORS.textBody,
    fontWeight: '600',
  },
  swatchNameSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
