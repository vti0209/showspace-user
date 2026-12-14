import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { BRAND_ASSETS } from '../../data/brandAssets';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

interface LogoProps {
  compact?: boolean;
  iconOnly?: boolean;
  size?: number;
}

/**
 * Official ShowSpace 3D App Logo + Wordmark.
 */
export const Logo: React.FC<LogoProps> = ({
  compact = false,
  iconOnly = false,
  size = SIZES.logoMark + 8,
}) => {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole={iconOnly ? 'image' : 'header'}
      accessibilityLabel="ShowSpace 3D"
    >
      <View style={[styles.markWrap, { width: size, height: size }]}>
        <Image
          source={BRAND_ASSETS.appLogo}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>
      {!iconOnly && (
        <>
          <Text style={TYPOGRAPHY.wordmark}>SHOWSPACE</Text>
          {!compact && (
            <View style={styles.tag3d}>
              <Text style={[TYPOGRAPHY.microTag, styles.tag3dText]}>3D</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  markWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  tag3d: {
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 2,
    borderRadius: RADIUS.small,
    backgroundColor: COLORS.primarySoft,
  },
  tag3dText: {
    color: COLORS.primary,
  },
});
