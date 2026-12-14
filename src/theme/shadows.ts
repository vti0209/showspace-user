import { ViewStyle } from 'react-native';
import { COLORS } from './colors';

export const SHADOWS: Record<string, ViewStyle> = {
  cardStyle: {
    shadowColor: COLORS.textPrimary,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  hudStyle: {
    shadowColor: COLORS.textPrimary,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  tabBarStyle: {
    shadowColor: COLORS.textPrimary,
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  ctaBarStyle: {
    shadowColor: COLORS.textPrimary,
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  tooltipGlowStyle: {
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  orangeGlowStyle: {
    shadowColor: COLORS.accent,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  neonBorderStyle: {
    shadowColor: COLORS.teal,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  viewportInnerStyle: {
    shadowColor: '#000000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 2 },
    elevation: 0,
  },
};
