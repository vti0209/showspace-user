import { COLORS } from '../../theme';
import {
  CameraPresetId,
  PhotoAssetKey,
  Vehicle,
  VehiclePartHotspot3D,
} from '../../types/models';

export interface ViewerStageBounds {
  width: number;
  height: number;
}

export interface VehicleMediaProfile {
  /** Natural width / height ratio of the underlying transparent vehicle cutout PNG */
  naturalAspectRatio: number;
  /** Unified React Native Image resizeMode (equivalent to CSS object-fit: contain) */
  resizeMode: 'contain';
  /** Facing direction of the vehicle nose in the source cutout */
  facing: 'left' | 'right';
  /** Subtle vertical grounding offset (% of container height) so tires rest naturally on showroom floor */
  floorOffsetPct: number;
  /** Optimal display scale inside the Full-HD showroom stage */
  stageScale: number;
}

export interface StageCameraTarget {
  zoom: number;
  panX: number;
  panY: number;
  yawDeg: number;
  pitchDeg: number;
}

export interface HotspotStageAnchor {
  xPct: number;
  yPct: number;
  focusZoom: number;
}

export const VIEWER_ZOOM_LIMITS = {
  min: 0.95,
  default: 1.0,
  max: 4.0,
  step: 0.5,
  doubleTapZoom: 2.2,
  panAutoThreshold: 1.35,
} as const;

export const VIEWER_CAMERA_PRESETS: ReadonlyArray<{
  id: CameraPresetId;
  label: string;
}> = [
  { id: 'overview', label: 'Tổng thể' },
  { id: 'front', label: 'Đầu xe' },
  { id: 'side', label: 'Hông xe' },
  { id: 'rear', label: 'Đuôi xe' },
  { id: 'closeup', label: 'Cận cảnh' },
];

/**
 * Unified neutral studio surface tokens shared across EVERY vehicle detail viewer
 * (cars, EVs, and motorbikes) so container, stage, and fullscreen modal never show
 * mismatched edges, blurred outer backdrops, or nested card seams.
 */
export const VIEWER_STUDIO_THEME = {
  canvasBackground: COLORS.viewerStudioBg,
  stageBackground: COLORS.viewerStudioBg,
  borderColor: COLORS.viewerStudioBorder,
  hudBackground: COLORS.viewerHudSurface,
  hudBorder: COLORS.viewerHudBorder,
  hudIconColor: COLORS.textPrimary,
  hotspotPinBackground: COLORS.viewerPinBg,
} as const;

/**
 * Normalized media profiles for every vehicle photograph asset.
 * Ensures consistent aspect framing and centering regardless of each source
 * image's native dimensions or background composition.
 */
export const VEHICLE_MEDIA_PROFILES: Record<PhotoAssetKey, VehicleMediaProfile> = {
  vehicleWhiteSuv: {
    naturalAspectRatio: 1376 / 768, // ~1.792 (16:9 Full-HD Cutout)
    resizeMode: 'contain',
    facing: 'right',
    floorOffsetPct: 0.05,
    stageScale: 0.96,
  },
  vehicleBlueEv: {
    naturalAspectRatio: 1200 / 896, // ~1.339 (4:3 Full-HD Cutout)
    resizeMode: 'contain',
    facing: 'left',
    floorOffsetPct: 0.04,
    stageScale: 0.94,
  },
  vehicleScooter: {
    naturalAspectRatio: 1200 / 896, // ~1.339 (4:3 Full-HD Cutout)
    resizeMode: 'contain',
    facing: 'right',
    floorOffsetPct: 0.02,
    stageScale: 0.9,
  },
  showroomHallMain: {
    naturalAspectRatio: 16 / 9,
    resizeMode: 'contain',
    facing: 'right',
    floorOffsetPct: 0,
    stageScale: 1,
  },
  showroomEvPanorama: {
    naturalAspectRatio: 16 / 9,
    resizeMode: 'contain',
    facing: 'right',
    floorOffsetPct: 0,
    stageScale: 1,
  },
  showroomMotoHall: {
    naturalAspectRatio: 16 / 9,
    resizeMode: 'contain',
    facing: 'right',
    floorOffsetPct: 0,
    stageScale: 1,
  },
};

export function getVehicleMediaProfile(vehicle: Vehicle): VehicleMediaProfile {
  return (
    VEHICLE_MEDIA_PROFILES[vehicle.photoKey] ?? {
      naturalAspectRatio: vehicle.bodyType === 'car' ? 16 / 9 : 4 / 3,
      resizeMode: 'contain',
      facing: 'right',
      floorOffsetPct: 0.04,
      stageScale: 0.94,
    }
  );
}

/**
 * Computes responsive viewer viewport height so both narrow mobile and wide desktop
 * keep generous room around the vehicle without letterbox bloat or cramped framing.
 */
export function getViewerViewportHeight(windowWidth: number): number {
  if (windowWidth >= 1024) return 560;
  if (windowWidth >= 768) return 500;
  return 384;
}

/**
 * Fits the vehicle media stage cleanly inside the studio container at its exact
 * natural aspect ratio (identical to object-fit: contain). Locking the inner
 * stage box to these exact dimensions guarantees:
 * 1. Zero image cropping and zero stretched pixels on any device width.
 * 2. Zero internal letterbox bars inside the media stage.
 * 3. Pixel-accurate hotspot alignment across mobile, tablet, desktop, and fullscreen.
 */
export function computeFittedStageFrame(
  vehicle: Vehicle,
  container: ViewerStageBounds
): ViewerStageBounds {
  const safeW = Math.max(container.width, 1);
  const safeH = Math.max(container.height, 1);
  const { naturalAspectRatio } = getVehicleMediaProfile(vehicle);
  const containerRatio = safeW / safeH;

  if (containerRatio >= naturalAspectRatio) {
    // Container is wider than the photo -> fit by full height, center horizontally
    const height = safeH;
    const width = Math.round(height * naturalAspectRatio);
    return { width: Math.min(width, safeW), height };
  }

  // Container is taller than the photo -> fit by full width, center vertically
  const width = safeW;
  const height = Math.round(width / naturalAspectRatio);
  return { width, height: Math.min(height, safeH) };
}

/**
 * Computes safe pan limits for a given zoom scale so dragging/focusing never
 * pushes the vehicle completely out of view.
 */
export function getStagePanLimits(
  stageFrame: ViewerStageBounds,
  container: ViewerStageBounds,
  zoom: number
): { maxX: number; maxY: number } {
  const scaledW = stageFrame.width * zoom;
  const scaledH = stageFrame.height * zoom;
  const maxX = Math.max(
    container.width * 0.14,
    (scaledW - container.width) / 2 + container.width * 0.08
  );
  const maxY = Math.max(
    container.height * 0.14,
    (scaledH - container.height) / 2 + container.height * 0.08
  );
  return { maxX, maxY };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Converts a normalized focus point (xPct, yPct in 0..100) on the fitted vehicle
 * image into exact clamped (panX, panY) offsets at the target zoom level.
 */
export function computePanForFocusPoint(
  xPct: number,
  yPct: number,
  zoom: number,
  stageFrame: ViewerStageBounds,
  container: ViewerStageBounds,
  verticalBiasPx = 0
): { panX: number; panY: number } {
  const rawPanX = (0.5 - xPct / 100) * stageFrame.width * zoom;
  const rawPanY = (0.5 - yPct / 100) * stageFrame.height * zoom + verticalBiasPx;
  const { maxX, maxY } = getStagePanLimits(stageFrame, container, zoom);
  return {
    panX: Math.round(clamp(rawPanX, -maxX, maxX)),
    panY: Math.round(clamp(rawPanY, -maxY, maxY)),
  };
}

/**
 * Per-hotspot coordinate mapping calibrated to each real vehicle photograph,
 * with automatic bodyType fallback for any future vehicle entries.
 */
const HOTSPOT_ANCHORS_BY_ID: Record<string, HotspotStageAnchor> = {
  // Volvo XC40 Ultimate (vehicleWhiteSuv, faces right)
  'hs-xc40-light': { xPct: 62, yPct: 51, focusZoom: 2.15 },
  'hs-xc40-wheel': { xPct: 54, yPct: 75, focusZoom: 2.35 },
  'hs-xc40-cabin': { xPct: 43, yPct: 28, focusZoom: 2.05 },
  'hs-xc40-dim': { xPct: 21, yPct: 48, focusZoom: 1.85 },

  // VinFast VF 6 Plus (vehicleWhiteSuv, faces right)
  'hs-vf6-led': { xPct: 62, yPct: 51, focusZoom: 2.15 },
  'hs-vf6-wheel': { xPct: 54, yPct: 75, focusZoom: 2.35 },
  'hs-vf6-screen': { xPct: 43, yPct: 28, focusZoom: 2.05 },
  'hs-vf6-dim': { xPct: 21, yPct: 48, focusZoom: 1.85 },

  // VinFast VF 5 Plus (vehicleBlueEv, faces left)
  'hs-vf5-front': { xPct: 27, yPct: 50, focusZoom: 2.15 },
  'hs-vf5-wheel': { xPct: 45, yPct: 74, focusZoom: 2.35 },
  'hs-vf5-battery': { xPct: 62, yPct: 57, focusZoom: 2.05 },
  'hs-vf5-dim': { xPct: 60, yPct: 33, focusZoom: 1.9 },

  // VinFast Feliz S (vehicleScooter, faces right)
  'hs-feliz-lamp': { xPct: 66, yPct: 44, focusZoom: 2.15 },
  'hs-feliz-seat': { xPct: 25, yPct: 46, focusZoom: 2.1 },
  'hs-feliz-motor': { xPct: 28, yPct: 71, focusZoom: 2.25 },

  // Honda SH 160i ABS (vehicleScooter, faces right)
  'hs-sh-abs': { xPct: 63, yPct: 74, focusZoom: 2.3 },
  'hs-sh-cockpit': { xPct: 53, yPct: 24, focusZoom: 2.15 },
  'hs-sh-seat': { xPct: 25, yPct: 47, focusZoom: 2.1 },

  // Honda Vision 110 (vehicleScooter, faces right)
  'hs-vis-front': { xPct: 66, yPct: 47, focusZoom: 2.15 },
  'hs-vis-smartkey': { xPct: 53, yPct: 28, focusZoom: 2.15 },
  'hs-vis-seat': { xPct: 24, yPct: 50, focusZoom: 2.1 },
};

export function getHotspotStageAnchor(
  vehicle: Vehicle,
  spot: VehiclePartHotspot3D,
  index: number
): HotspotStageAnchor {
  const exact = HOTSPOT_ANCHORS_BY_ID[spot.id];
  if (exact) return exact;

  const profile = getVehicleMediaProfile(vehicle);
  if (vehicle.bodyType === 'car') {
    const rightFacing: HotspotStageAnchor[] = [
      { xPct: 73, yPct: 53, focusZoom: 2.15 },
      { xPct: 60, yPct: 72, focusZoom: 2.35 },
      { xPct: 44, yPct: 31, focusZoom: 2.05 },
      { xPct: 19, yPct: 47, focusZoom: 1.85 },
    ];
    const base = rightFacing[index % rightFacing.length];
    return profile.facing === 'left'
      ? { ...base, xPct: 100 - base.xPct }
      : base;
  }

  const scooterDefaults: HotspotStageAnchor[] = [
    { xPct: 65, yPct: 44, focusZoom: 2.15 },
    { xPct: 53, yPct: 33, focusZoom: 2.15 },
    { xPct: 36, yPct: 50, focusZoom: 2.15 },
  ];
  const base = scooterDefaults[index % scooterDefaults.length];
  return profile.facing === 'left'
    ? { ...base, xPct: 100 - base.xPct }
    : base;
}

/**
 * Resolves smooth, responsive camera preset targets tailored to the vehicle's
 * orientation, natural aspect ratio, and active viewport size.
 */
export function getPresetCameraTarget(
  vehicle: Vehicle,
  preset: CameraPresetId,
  stageFrame: ViewerStageBounds,
  container: ViewerStageBounds
): StageCameraTarget {
  const profile = getVehicleMediaProfile(vehicle);
  const frontX = profile.facing === 'left' ? 28 : 74;
  const rearX = profile.facing === 'left' ? 78 : 20;
  const wheelX =
    vehicle.bodyType === 'car'
      ? profile.facing === 'left'
        ? 49
        : 60
      : profile.facing === 'left'
        ? 34
        : 66;
  const wheelY = vehicle.bodyType === 'car' ? 68 : 66;

  switch (preset) {
    case 'front': {
      const zoom = 1.85;
      const { panX, panY } = computePanForFocusPoint(
        frontX,
        50,
        zoom,
        stageFrame,
        container
      );
      return {
        zoom,
        panX,
        panY,
        yawDeg: profile.facing === 'left' ? 336 : 24,
        pitchDeg: 0,
      };
    }
    case 'side': {
      const zoom = 1.24;
      const { panX, panY } = computePanForFocusPoint(
        50,
        52,
        zoom,
        stageFrame,
        container
      );
      return { zoom, panX, panY, yawDeg: 90, pitchDeg: 0 };
    }
    case 'rear': {
      const zoom = 1.85;
      const { panX, panY } = computePanForFocusPoint(
        rearX,
        50,
        zoom,
        stageFrame,
        container
      );
      return {
        zoom,
        panX,
        panY,
        yawDeg: profile.facing === 'left' ? 160 : 200,
        pitchDeg: 0,
      };
    }
    case 'closeup': {
      const zoom = 2.3;
      const { panX, panY } = computePanForFocusPoint(
        wheelX,
        wheelY,
        zoom,
        stageFrame,
        container
      );
      return {
        zoom,
        panX,
        panY,
        yawDeg: profile.facing === 'left' ? 318 : 42,
        pitchDeg: 0,
      };
    }
    case 'overview':
    default:
      return {
        zoom: VIEWER_ZOOM_LIMITS.default,
        panX: 0,
        panY: 0,
        yawDeg: 0,
        pitchDeg: 0,
      };
  }
}
