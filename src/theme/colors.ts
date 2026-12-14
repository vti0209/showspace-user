/**
 * ShowSpace 3D — Color Tokens (Atelier Automotive Edition v2)
 * Single source of truth for all colors across the application.
 */

export const COLORS = {
  // Primary (Deep Claret)
  primary: '#6E1230',
  primaryDark: '#3D0A1C',
  primaryAccent: '#8E2440',
  onPrimary: '#FFFFFF',

  // Accent (Bronze / Amber)
  accent: '#A8550F',
  accentLight: '#D98B3A',
  onAccent: '#FFFFFF',

  // Precision 3D (Teal)
  teal: '#1FA8BC',
  tealSoft: '#DDF7FA',
  tealDeep: '#0B6E7E',

  // Typography Colors (Navy Family)
  textPrimary: '#17233D',
  textSecondary: '#5F6B7A',
  textBody: '#232F42',
  navySlate: '#334E68',

  // Surface & Canvas
  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceSubtle: '#EEF3F9',
  warmCream: '#FBF2E9',
  creamSand: '#EDE0D2',

  // 3D Viewport Dark (Immersive Studio)
  viewport3DBg: '#111A2E',
  viewport3DDeep: '#0A1020',
  viewport3DGrid: 'rgba(31, 168, 188, 0.16)',
  viewportOverlay: 'rgba(4, 10, 22, 0.64)',
  neonGlow: 'rgba(168, 85, 15, 0.28)',
  neonTeal: 'rgba(31, 168, 188, 0.32)',
  glassDarkBg: 'rgba(4, 10, 22, 0.55)',
  glassDarkBorder: 'rgba(255, 255, 255, 0.14)',

  // Borders & Dividers
  border: '#E2E8F0',
  borderAlt: '#E8EBF2',

  // Semantic Status
  success: '#12805C',
  successSoft: '#E7F5EE',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  warning: '#96560A',
  warningSoft: '#FFF4DF',

  // Car Render Support
  studioNight: '#0B1426',
  studioMid: '#16243B',
  studioGlow: '#243A5A',
  metalLight: '#C9D3E3',
  metalMid: '#8C9AAE',
  metalDark: '#465770',
  tire: '#181C24',
  spotlight: 'rgba(217, 139, 58, 0.18)',
  carSilver: '#CDD6E4',
  carBlue: '#2B5C8A',

  // --- Added Tokens (UI states, additional vehicle finishes, Map SVG terrain) ---
  disabledBg: '#E2E8F0',
  disabledText: '#94A3B8',
  transparent: 'transparent',
  whiteSoft: 'rgba(255, 255, 255, 0.72)',
  whiteFaint: 'rgba(255, 255, 255, 0.18)',
  primarySoft: 'rgba(110, 18, 48, 0.10)',
  accentSoft: 'rgba(168, 85, 15, 0.12)',
  errorSoft: 'rgba(186, 26, 26, 0.22)',
  backdropScrim: 'rgba(10, 16, 32, 0.52)',

  // Extended Vehicle Finishes & Studio Details
  carClaret: '#6E1230',
  carBronze: '#A8550F',
  carTeal: '#156B78',
  carPearl: '#E8EEF5',
  carObsidian: '#1D2432',
  carEmerald: '#165B4C',
  carChampagne: '#C8B294',
  carGlass: 'rgba(180, 215, 238, 0.42)',
  carGlassHex: '#8FB8D6',
  carInteriorLeather: '#2A2226',
  carInteriorTan: '#9C6B43',
  carCaliperRed: '#C82828',
  carHeadlight: 'rgba(255, 244, 214, 0.92)',
  carHeadlightHex: '#FFF6DC',
  carTaillight: 'rgba(214, 48, 48, 0.88)',
  carTaillightHex: '#E03131',
  carShadow: 'rgba(4, 10, 22, 0.55)',

  // Spacious 3D Showroom Architectural Materials (Hex for Three.js)
  hallCeiling: '#F4F6FA',
  hallWall: '#E9EEF5',
  hallWallAccent: '#DCE4F0',
  hallFloorTile: '#D8E0EC',
  hallFloorGrid: '#BAC7DA',
  hallPodiumTop: '#162238',
  hallPodiumRing: '#1FA8BC',
  hallColumn: '#CBD5E1',
  hallWood: '#8C6239',
  hallPlantLeaf: '#2F6F4E',
  hallSkyLight: '#DCEEFF',
  hallSpotWarm: '#FFF2DC',
  hallAmbient: '#E8F0FA',

  // Unified Clean Studio Viewer Surface (Shared across all Vehicle Detail Viewers)
  viewerStudioBg: '#EEF2F7',
  viewerStudioBorder: '#DCE4F0',
  viewerHudSurface: 'rgba(255, 255, 255, 0.92)',
  viewerHudBorder: 'rgba(23, 35, 61, 0.14)',
  viewerPinBg: 'rgba(17, 26, 46, 0.86)',

  // MOBA Minimap Terrain & HUD Tokens (Da Nang)
  mapSea: '#0C223B',
  mapSeaFoam: 'rgba(31, 168, 188, 0.22)',
  mapRiver: '#123654',
  mapRiverCurrent: 'rgba(31, 168, 188, 0.35)',
  mapLand: '#131E33',
  mapJungle: '#162A3A',
  mapJungleInner: '#1B3544',
  mapLaneOutline: '#283A57',
  mapLaneCore: '#1C2B45',
  mapLaneDash: 'rgba(217, 139, 58, 0.36)',
  mapTowerFill: '#334E68',
  mapTowerRing: 'rgba(217, 139, 58, 0.45)',
  mapBaseBlue: 'rgba(31, 168, 188, 0.28)',
  mapBaseRed: 'rgba(186, 26, 26, 0.28)',
  mapDistrictLabel: 'rgba(201, 211, 227, 0.32)',
  mapFogEdge: 'rgba(10, 16, 32, 0.84)',
  mapFogMid: 'rgba(10, 16, 32, 0.36)',
  mapDotVerified: '#D98B3A',
  mapDotHot: '#E53935',
  mapDotHotPulse: 'rgba(229, 57, 53, 0.38)',
  mapDotVerifiedGlow: 'rgba(217, 139, 58, 0.36)',
  mapDotBorder: '#FFFFFF',
  mapRadarSweep: 'rgba(31, 168, 188, 0.28)',
  mapRadarRing: 'rgba(31, 168, 188, 0.55)',
  mapClusterDefault: '#A8550F',
  mapClusterHotStart: '#BA1A1A',
  mapClusterHotEnd: '#D98B3A',
} as const;

export type ColorToken = keyof typeof COLORS;
