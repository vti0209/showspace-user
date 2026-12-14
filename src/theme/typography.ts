import { TextStyle } from 'react-native';
import { COLORS } from './colors';

export const FONT_NAMES = {
  openSansRegular: 'OpenSans_400Regular',
  openSansMedium: 'OpenSans_500Medium',
  openSansSemiBold: 'OpenSans_600SemiBold',
  openSansBold: 'OpenSans_700Bold',
  openSansExtraBold: 'OpenSans_800ExtraBold',
} as const;

export const TYPOGRAPHY: Record<string, TextStyle> = {
  heroDisplay: {
    fontFamily: FONT_NAMES.openSansExtraBold,
    fontSize: 24,
    lineHeight: 30,
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    fontFamily: FONT_NAMES.openSansBold,
    fontSize: 19,
    lineHeight: 25,
    color: COLORS.textPrimary,
  },
  cardTitle: {
    fontFamily: FONT_NAMES.openSansSemiBold,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.textPrimary,
  },
  bodyText: {
    fontFamily: FONT_NAMES.openSansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textBody,
  },
  caption: {
    fontFamily: FONT_NAMES.openSansMedium,
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  microTag: {
    fontFamily: FONT_NAMES.openSansBold,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: COLORS.textPrimary,
  },
  price: {
    fontFamily: FONT_NAMES.openSansBold,
    fontSize: 19,
    lineHeight: 24,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  metric: {
    fontFamily: FONT_NAMES.openSansBold,
    fontSize: 18,
    lineHeight: 22,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  buttonLabel: {
    fontFamily: FONT_NAMES.openSansSemiBold,
    fontSize: 14.5,
    lineHeight: 20,
    color: COLORS.onPrimary,
  },
  tabLabel: {
    fontFamily: FONT_NAMES.openSansSemiBold,
    fontSize: 11,
    lineHeight: 14,
  },
  wordmark: {
    fontFamily: FONT_NAMES.openSansExtraBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 0.8,
    color: COLORS.textPrimary,
  },
  heroSub: {
    fontFamily: FONT_NAMES.openSansMedium,
    fontSize: 14.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
};
