export const SPACING = {
  xs: 4,
  sm: 8,
  itemGap: 8,
  md: 16,
  screenPadding: 16,
  cardPadding: 16,
  sectionGap: 22,
  lg: 24,
  xl: 32,
  safeAreaBottom: 34,
  safeAreaTop: 44,
} as const;

export const RADIUS = {
  small: 8,
  buttonSmall: 10,
  button: 12,
  input: 12,
  card: 16,
  viewport3D: 20,
  bottomSheet: 24,
  pill: 9999,
} as const;

export const SIZES = {
  progressBar: 8,
  chip: 36,
  iconButton: 44,
  primaryButton: 48,
  input: 48,
  finalButton: 50,
  topAppBar: 56,
  bottomNavBar: 64,

  // Added layout & visual sizing tokens
  hairline: 1,
  borderWidth: 1.5,
  dotSm: 8,
  dotMd: 14,
  dotLg: 20,
  logoMark: 28,
  thumbSm: 56,
  thumbMd: 84,
  avatarLg: 68,
  bannerHeight: 156,
  viewerHeight: 430,
  viewerHeightExpanded: 580,
  panoramaHeight: 490,
  panoramaHeightExpanded: 640,
  showroomCoverHeight: 154,
  showroomCardWidth: 292,
  mapCluster: 34,
  grabberWidth: 40,
  grabberHeight: 4,
} as const;

export const GLASS = {
  light: {
    backgroundColor: 'rgba(255, 255, 255, 0.88)',
    borderColor: 'rgba(242, 226, 209, 0.6)',
  },
  dark: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
} as const;
