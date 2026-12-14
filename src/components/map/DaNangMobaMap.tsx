import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { PLAYER_LOCATION } from '../../data/banners';
import { COLORS, FONT_NAMES, RADIUS, SHADOWS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Showroom } from '../../types/models';
import {
  clusterShowrooms,
  getMapZoomLevel,
  MapCluster,
} from '../../utils/cluster';

const MAP_WORLD_SIZE = 400; // Maps 0..100 normalized coords by * 4
const MIN_SCALE = 1.0;
const MAX_SCALE = 3.0;

interface DaNangMobaMapProps {
  showrooms: Showroom[];
  cityScope?: string;
  selectedShowroomId: string | null;
  onSelectShowroom: (showroom: Showroom) => void;
  onClearSelection: () => void;
  focusTarget: Showroom | null;
}

const PulsingHotRing: React.FC<{ active: boolean }> = ({ active }) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!active) return;
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.9, { duration: 1100, easing: Easing.out(Easing.ease) }),
        withTiming(1, { duration: 0 })
      ),
      -1,
      false
    );
  }, [active, pulse]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 2.0 - pulse.value,
  }));

  if (!active) return null;

  return <Animated.View pointerEvents="none" style={[styles.hotPulseRing, animStyle]} />;
};

export const DaNangMobaMap: React.FC<DaNangMobaMapProps> = ({
  showrooms,
  cityScope = 'Toàn quốc',
  selectedShowroomId,
  onSelectShowroom,
  onClearSelection,
  focusTarget,
}) => {
  const [viewport, setViewport] = useState({ width: 360, height: 520 });
  const [committedScale, setCommittedScale] = useState(1.0);

  // Single transform shared values on the map world container (60fps worklet driven)
  const scale = useSharedValue(1.0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedScale = useSharedValue(1.0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  // Radar rotation shared value
  const radarAngle = useSharedValue(0);

  useEffect(() => {
    radarAngle.value = withRepeat(
      withTiming(360, { duration: 3600, easing: Easing.linear }),
      -1,
      false
    );
  }, [radarAngle]);

  const radarStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${radarAngle.value}deg` }],
  }));

  const clampOffset = (val: number, s: number, dim: number) => {
    'worklet';
    const maxOffset = ((s - 1) * dim) / 2 + 40;
    return Math.max(-maxOffset, Math.min(maxOffset, val));
  };

  const commitZoom = (nextScale: number) => {
    setCommittedScale(nextScale);
  };

  const animateTo = (nextScale: number, nextX: number, nextY: number) => {
    const clampedS = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale));
    const clampedX = clampOffset(nextX, clampedS, viewport.width);
    const clampedY = clampOffset(nextY, clampedS, viewport.height);
    scale.value = withSpring(clampedS, { damping: 20, stiffness: 180 });
    translateX.value = withSpring(clampedX, { damping: 20, stiffness: 180 });
    translateY.value = withSpring(clampedY, { damping: 20, stiffness: 180 });
    savedScale.value = clampedS;
    savedX.value = clampedX;
    savedY.value = clampedY;
    setCommittedScale(clampedS);
  };

  // Focus on showroom when navigated via "See on map ›"
  useEffect(() => {
    if (!focusTarget) return;
    const targetScale = 2.2;
    const normDx = (0.5 - focusTarget.x / 100) * viewport.width * targetScale;
    const normDy = (0.5 - focusTarget.y / 100) * viewport.height * targetScale;
    animateTo(targetScale, normDx, normDy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTarget?.id]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onStart(() => {
          savedX.value = translateX.value;
          savedY.value = translateY.value;
        })
        .onUpdate((e) => {
          translateX.value = clampOffset(
            savedX.value + e.translationX,
            scale.value,
            viewport.width
          );
          translateY.value = clampOffset(
            savedY.value + e.translationY,
            scale.value,
            viewport.height
          );
        })
        .onEnd(() => {
          savedX.value = translateX.value;
          savedY.value = translateY.value;
        }),
    [scale, translateX, translateY, savedX, savedY, viewport.width, viewport.height]
  );

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .onStart(() => {
          savedScale.value = scale.value;
        })
        .onUpdate((e) => {
          const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, savedScale.value * e.scale));
          scale.value = next;
          translateX.value = clampOffset(translateX.value, next, viewport.width);
          translateY.value = clampOffset(translateY.value, next, viewport.height);
        })
        .onEnd(() => {
          savedScale.value = scale.value;
          runOnJS(commitZoom)(scale.value);
        }),
    [scale, savedScale, translateX, translateY, viewport.width, viewport.height]
  );

  const doubleTapGesture = useMemo(
    () =>
      Gesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          const next = scale.value < 1.8 ? 2.1 : 1.0;
          scale.value = withSpring(next, { damping: 20, stiffness: 180 });
          if (next === 1.0) {
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
            savedX.value = 0;
            savedY.value = 0;
          }
          savedScale.value = next;
          runOnJS(commitZoom)(next);
        }),
    [scale, savedScale, translateX, translateY, savedX, savedY]
  );

  const composedGesture = useMemo(
    () => Gesture.Simultaneous(panGesture, pinchGesture, doubleTapGesture),
    [panGesture, pinchGesture, doubleTapGesture]
  );

  const worldAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const mappedShowrooms = useMemo(() => {
    if (cityScope === 'Toàn quốc') {
      return showrooms.map((s) => ({
        ...s,
        x: s.nationalX,
        y: s.nationalY,
      }));
    }
    return showrooms;
  }, [cityScope, showrooms]);

  const clusters = useMemo(
    () => clusterShowrooms(mappedShowrooms, committedScale),
    [mappedShowrooms, committedScale]
  );

  const areaLabels = useMemo(() => {
    if (cityScope === 'Toàn quốc') {
      return [
        { text: 'HÀ NỘI', x: 184, y: 74 },
        { text: 'HẢI PHÒNG', x: 248, y: 98 },
        { text: 'ĐÀ NẴNG', x: 234, y: 202 },
        { text: 'BIỂN ĐÔNG', x: 334, y: 170 },
        { text: 'TP. HỒ CHÍ MINH', x: 212, y: 318 },
        { text: 'CẦN THƠ', x: 152, y: 362 },
      ];
    }
    if (cityScope === 'Hà Nội') {
      return [
        { text: 'TÂY HỒ', x: 190, y: 112 },
        { text: 'CẦU GIẤY', x: 132, y: 196 },
        { text: 'HOÀN KIẾM', x: 212, y: 196 },
        { text: 'LONG BIÊN', x: 278, y: 168 },
        { text: 'HÀ ĐÔNG', x: 128, y: 304 },
        { text: 'HOÀNG MAI', x: 242, y: 312 },
      ];
    }
    if (cityScope === 'TP. Hồ Chí Minh') {
      return [
        { text: 'QUẬN 1', x: 192, y: 208 },
        { text: 'TP. THỦ ĐỨC', x: 274, y: 176 },
        { text: 'BÌNH THẠNH', x: 208, y: 146 },
        { text: 'QUẬN 7', x: 212, y: 300 },
        { text: 'TÂN BÌNH', x: 126, y: 184 },
        { text: 'BÌNH CHÁNH', x: 124, y: 312 },
      ];
    }
    return [
      { text: 'LIÊN CHIỂU', x: 104, y: 96 },
      { text: 'THANH KHÊ', x: 142, y: 168 },
      { text: 'HẢI CHÂU', x: 196, y: 214 },
      { text: 'SƠN TRÀ', x: 266, y: 128 },
      { text: 'NGŨ HÀNH SƠN', x: 268, y: 292 },
      { text: 'CẨM LỆ', x: 138, y: 312 },
    ];
  }, [cityScope]);

  const zoomLevel = getMapZoomLevel(committedScale);
  const showShopLabels = zoomLevel >= 1;

  const handleClusterPress = (cluster: MapCluster) => {
    if (cluster.isCluster) {
      const targetScale = committedScale < 1.35 ? 1.75 : 2.35;
      const dx = (0.5 - cluster.x / 100) * viewport.width * targetScale;
      const dy = (0.5 - cluster.y / 100) * viewport.height * targetScale;
      animateTo(targetScale, dx, dy);
      return;
    }
    const target = cluster.items[0];
    if (target) {
      onSelectShowroom(target);
    }
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setViewport({ width, height });
    }
  };

  const webWheelProps =
    Platform.OS === 'web'
      ? {
          onWheel: (e: { deltaY: number; preventDefault?: () => void }) => {
            e.preventDefault?.();
            const step = e.deltaY < 0 ? 0.25 : -0.25;
            const next = Math.max(
              MIN_SCALE,
              Math.min(MAX_SCALE, committedScale + step)
            );
            animateTo(next, translateX.value, translateY.value);
          },
        }
      : {};

  return (
    <View style={styles.root} onLayout={handleLayout} {...webWheelProps}>
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[styles.worldContainer, worldAnimStyle]}>
          {/* Background tap clears selected showroom */}
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClearSelection}
            accessibilityLabel="Bản đồ showroom ảo Đà Nẵng"
          >
            {/* Stylized MOBA Minimap SVG */}
            <Svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${MAP_WORLD_SIZE} ${MAP_WORLD_SIZE}`}
              preserveAspectRatio="xMidYMid slice"
            >
              <Defs>
                <LinearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={COLORS.mapLand} />
                  <Stop offset="1" stopColor={COLORS.mapSea} />
                </LinearGradient>
                <LinearGradient id="clusterHotGrad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor={COLORS.mapClusterHotStart} />
                  <Stop offset="1" stopColor={COLORS.mapClusterHotEnd} />
                </LinearGradient>
                <RadialGradient id="edgeFog" cx="50%" cy="50%" r="54%">
                  <Stop offset="0.65" stopColor={COLORS.viewport3DBg} stopOpacity="0" />
                  <Stop offset="0.88" stopColor={COLORS.mapFogMid} stopOpacity="0.45" />
                  <Stop offset="1" stopColor={COLORS.mapFogEdge} stopOpacity="0.92" />
                </RadialGradient>
              </Defs>

              {/* Base dark studio canvas */}
              <Rect
                x="0"
                y="0"
                width={MAP_WORLD_SIZE}
                height={MAP_WORLD_SIZE}
                fill={COLORS.viewport3DBg}
              />

              {/* Landmass & East Sea on the right */}
              <Path
                d="M 0 0 L 296 0 C 334 44, 344 96, 314 148 C 292 184, 318 250, 336 330 L 352 400 L 400 400 L 400 0 Z"
                fill={COLORS.mapSea}
              />
              <Path
                d="M 294 0 C 332 44, 342 96, 312 148 C 290 184, 316 250, 334 330 L 350 400"
                fill="none"
                stroke={COLORS.mapSeaFoam}
                strokeWidth="3"
              />

              {/* Subtle 3D Grid Lines */}
              {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((pos) => (
                <React.Fragment key={`grid-${pos}`}>
                  <Line
                    x1={pos}
                    y1={0}
                    x2={pos}
                    y2={MAP_WORLD_SIZE}
                    stroke={COLORS.viewport3DGrid}
                    strokeWidth="0.7"
                  />
                  <Line
                    x1={0}
                    y1={pos}
                    x2={MAP_WORLD_SIZE}
                    y2={pos}
                    stroke={COLORS.viewport3DGrid}
                    strokeWidth="0.7"
                  />
                </React.Fragment>
              ))}

              {/* Jungle Terrain Blobs */}
              <Ellipse cx="110" cy="112" rx="46" ry="32" fill={COLORS.mapJungle} />
              <Ellipse cx="114" cy="110" rx="28" ry="18" fill={COLORS.mapJungleInner} />
              <Ellipse cx="136" cy="252" rx="52" ry="34" fill={COLORS.mapJungle} />
              <Ellipse cx="132" cy="250" rx="30" ry="19" fill={COLORS.mapJungleInner} />
              <Ellipse cx="262" cy="238" rx="34" ry="44" fill={COLORS.mapJungle} />
              <Ellipse cx="260" cy="240" rx="18" ry="25" fill={COLORS.mapJungleInner} />

              {/* Han River cutting through Da Nang */}
              <Path
                d="M 188 0 C 194 60, 224 115, 224 180 C 224 235, 204 295, 214 400"
                fill="none"
                stroke={COLORS.mapRiver}
                strokeWidth="20"
                strokeLinecap="round"
              />
              <Path
                d="M 188 0 C 194 60, 224 115, 224 180 C 224 235, 204 295, 214 400"
                fill="none"
                stroke={COLORS.mapRiverCurrent}
                strokeWidth="3"
                strokeDasharray="10 8"
              />

              {/* Three MOBA Lanes: Top, Mid, Bottom (Outline + Core + Dashed Centerline) */}
              {/* Top Lane */}
              <Path
                d="M 64 342 L 64 94 Q 64 56 102 56 L 316 56"
                fill="none"
                stroke={COLORS.mapLaneOutline}
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M 64 342 L 64 94 Q 64 56 102 56 L 316 56"
                fill="none"
                stroke={COLORS.mapLaneCore}
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M 64 342 L 64 94 Q 64 56 102 56 L 316 56"
                fill="none"
                stroke={COLORS.mapLaneDash}
                strokeWidth="1.4"
                strokeDasharray="6 6"
              />

              {/* Mid Lane */}
              <Path
                d="M 68 336 L 312 64"
                fill="none"
                stroke={COLORS.mapLaneOutline}
                strokeWidth="17"
                strokeLinecap="round"
              />
              <Path
                d="M 68 336 L 312 64"
                fill="none"
                stroke={COLORS.mapLaneCore}
                strokeWidth="12"
                strokeLinecap="round"
              />
              <Path
                d="M 68 336 L 312 64"
                fill="none"
                stroke={COLORS.mapLaneDash}
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />

              {/* Bottom Lane */}
              <Path
                d="M 74 344 L 266 344 Q 302 344 302 308 L 302 74"
                fill="none"
                stroke={COLORS.mapLaneOutline}
                strokeWidth="16"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M 74 344 L 266 344 Q 302 344 302 308 L 302 74"
                fill="none"
                stroke={COLORS.mapLaneCore}
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M 74 344 L 266 344 Q 302 344 302 308 L 302 74"
                fill="none"
                stroke={COLORS.mapLaneDash}
                strokeWidth="1.4"
                strokeDasharray="6 6"
              />

              {/* Two Corner Bases */}
              <Circle cx="64" cy="342" r="28" fill={COLORS.mapBaseBlue} />
              <Circle
                cx="64"
                cy="342"
                r="14"
                fill={COLORS.teal}
                fillOpacity="0.65"
                stroke={COLORS.mapDotBorder}
                strokeWidth="1.5"
              />
              <Circle cx="308" cy="60" r="26" fill={COLORS.mapBaseRed} />
              <Circle
                cx="308"
                cy="60"
                r="13"
                fill={COLORS.error}
                fillOpacity="0.7"
                stroke={COLORS.mapDotBorder}
                strokeWidth="1.5"
              />

              {/* Lane Towers */}
              {[
                { x: 64, y: 184 },
                { x: 162, y: 56 },
                { x: 146, y: 248 },
                { x: 238, y: 146 },
                { x: 186, y: 344 },
                { x: 302, y: 196 },
              ].map((t, i) => (
                <G key={`tower-${i}`}>
                  <Circle
                    cx={t.x}
                    cy={t.y}
                    r="8"
                    fill={COLORS.mapTowerRing}
                  />
                  <Circle
                    cx={t.x}
                    cy={t.y}
                    r="4.5"
                    fill={COLORS.mapTowerFill}
                    stroke={COLORS.mapDotBorder}
                    strokeWidth="1"
                  />
                </G>
              ))}

              {/* Faint Area / District Labels (Vietnamese diacritics) */}
              {areaLabels.map((lbl) => (
                <SvgText
                  key={lbl.text}
                  x={lbl.x}
                  y={lbl.y}
                  fill={COLORS.mapDistrictLabel}
                  fontFamily={FONT_NAMES.openSansBold}
                  fontSize={TYPOGRAPHY.caption.fontSize}
                  fontWeight="700"
                  textAnchor="middle"
                >
                  {lbl.text}
                </SvgText>
              ))}

              {/* Edge Fog / Vignette */}
              <Rect
                x="0"
                y="0"
                width={MAP_WORLD_SIZE}
                height={MAP_WORLD_SIZE}
                fill="url(#edgeFog)"
              />
            </Svg>
          </Pressable>

          {/* Player Marker with Rotating Radar Sweep */}
          <View
            pointerEvents="none"
            style={[
              styles.markerAnchor,
              {
                left: `${PLAYER_LOCATION.x}%`,
                top: `${PLAYER_LOCATION.y}%`,
              },
            ]}
          >
            <View style={styles.radarRangeRing} />
            <Animated.View style={[styles.radarSweepWrap, radarStyle]}>
              <Svg width={56} height={56} viewBox="0 0 56 56">
                <Path
                  d="M 28 28 L 28 2 A 26 26 0 0 1 50 16 Z"
                  fill={COLORS.mapRadarSweep}
                />
              </Svg>
            </Animated.View>
            <View style={styles.playerDot} />
          </View>

          {/* Clustered or Individual Showroom Markers */}
          {clusters.map((cluster) => {
            if (cluster.isCluster) {
              return (
                <Pressable
                  key={cluster.id}
                  onPress={() => handleClusterPress(cluster)}
                  accessibilityRole="button"
                  accessibilityLabel={`Cụm ${cluster.count} showroom, chạm để phóng to`}
                  style={[
                    styles.clusterAnchor,
                    { left: `${cluster.x}%`, top: `${cluster.y}%` },
                  ]}
                >
                  <Svg
                    width={SIZES.mapCluster}
                    height={SIZES.mapCluster}
                    viewBox="0 0 34 34"
                  >
                    <Defs>
                      <LinearGradient id="cHot" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor={COLORS.mapClusterHotStart} />
                        <Stop offset="1" stopColor={COLORS.mapClusterHotEnd} />
                      </LinearGradient>
                    </Defs>
                    <Circle
                      cx="17"
                      cy="17"
                      r="15"
                      fill={cluster.hasHot ? 'url(#cHot)' : COLORS.mapClusterDefault}
                      stroke={COLORS.mapDotBorder}
                      strokeWidth="2"
                    />
                  </Svg>
                  <Text style={[TYPOGRAPHY.caption, styles.clusterCount]}>
                    {cluster.count}
                  </Text>
                </Pressable>
              );
            }

            const showroom = cluster.items[0];
            const isHot = showroom.type === 'hot';
            const isSelected = showroom.id === selectedShowroomId;

            return (
              <Pressable
                key={showroom.id}
                onPress={() => onSelectShowroom(showroom)}
                accessibilityRole="button"
                accessibilityLabel={`${showroom.name}, ${showroom.type === 'hot' ? `${showroom.liveViewers} đang xem` : 'Đã xác thực'}`}
                style={[
                  styles.dotTouchArea,
                  { left: `${showroom.x}%`, top: `${showroom.y}%` },
                ]}
              >
                <PulsingHotRing active={isHot} />
                <View
                  style={[
                    styles.dotCircle,
                    isHot ? styles.dotHot : styles.dotVerified,
                    isSelected && styles.dotSelected,
                  ]}
                />
                {showShopLabels && (
                  <View style={styles.shopLabelPill}>
                    <Text numberOfLines={1} style={[TYPOGRAPHY.microTag, styles.shopLabelText]}>
                      {showroom.name}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </Animated.View>
      </GestureDetector>

      {/* Map Control Buttons (+ / - / Locate Me) */}
      <View style={styles.controlsCol}>
        <Pressable
          onPress={() => animateTo(committedScale + 0.5, translateX.value, translateY.value)}
          accessibilityRole="button"
          accessibilityLabel="Phóng to bản đồ"
          style={styles.hudBtn}
        >
          <Ionicons name="add" size={20} color={COLORS.onPrimary} />
        </Pressable>
        <Pressable
          onPress={() => animateTo(committedScale - 0.5, translateX.value, translateY.value)}
          accessibilityRole="button"
          accessibilityLabel="Thu nhỏ bản đồ"
          style={styles.hudBtn}
        >
          <Ionicons name="remove" size={20} color={COLORS.onPrimary} />
        </Pressable>
        <Pressable
          onPress={() => animateTo(1.0, 0, 0)}
          accessibilityRole="button"
          accessibilityLabel="Định vị về vị trí của tôi"
          style={styles.hudBtn}
        >
          <Ionicons name="locate" size={19} color={COLORS.teal} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: COLORS.viewport3DBg,
  },
  worldContainer: {
    flex: 1,
  },
  markerAnchor: {
    position: 'absolute',
    width: 56,
    height: 56,
    marginLeft: -28,
    marginTop: -28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarRangeRing: {
    position: 'absolute',
    width: 54,
    height: 54,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.mapRadarRing,
  },
  radarSweepWrap: {
    position: 'absolute',
    width: 56,
    height: 56,
  },
  playerDot: {
    width: SIZES.dotMd,
    height: SIZES.dotMd,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.teal,
    borderWidth: 2.5,
    borderColor: COLORS.mapDotBorder,
    ...SHADOWS.neonBorderStyle,
  },
  clusterAnchor: {
    position: 'absolute',
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    marginLeft: -22,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clusterCount: {
    position: 'absolute',
    color: COLORS.onPrimary,
    fontWeight: '800',
  },
  dotTouchArea: {
    position: 'absolute',
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    marginLeft: -22,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hotPulseRing: {
    position: 'absolute',
    width: SIZES.dotLg,
    height: SIZES.dotLg,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.mapDotHotPulse,
  },
  dotCircle: {
    width: SIZES.dotMd + 2,
    height: SIZES.dotMd + 2,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: COLORS.mapDotBorder,
  },
  dotVerified: {
    backgroundColor: COLORS.mapDotVerified,
    ...SHADOWS.orangeGlowStyle,
  },
  dotHot: {
    backgroundColor: COLORS.mapDotHot,
    ...SHADOWS.tooltipGlowStyle,
  },
  dotSelected: {
    transform: [{ scale: 1.38 }],
    borderColor: COLORS.teal,
  },
  shopLabelPill: {
    position: 'absolute',
    top: SIZES.iconButton - 6,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    maxWidth: 150,
  },
  shopLabelText: {
    color: COLORS.onPrimary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  controlsCol: {
    position: 'absolute',
    right: SPACING.md,
    bottom: SPACING.lg,
    gap: SPACING.sm,
  },
  hudBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.hudStyle,
  },
});
