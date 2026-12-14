import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Button } from './Button';

interface EmptyStateProps {
  iconName: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  iconName,
  title,
  description,
  ctaLabel,
  onCtaPress,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons name={iconName} size={28} color={COLORS.primary} />
      </View>
      <Text style={[TYPOGRAPHY.sectionTitle, styles.title]}>{title}</Text>
      <Text style={[TYPOGRAPHY.bodyText, styles.description]}>{description}</Text>
      {ctaLabel && onCtaPress && (
        <Button
          label={ctaLabel}
          onPress={onCtaPress}
          variant="primary"
          style={styles.button}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
  },
  iconWrap: {
    width: SIZES.topAppBar,
    height: SIZES.topAppBar,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  description: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    maxWidth: 300,
  },
  button: {
    marginTop: SPACING.md,
    minWidth: 180,
  },
});
