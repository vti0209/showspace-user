import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES } from '../../theme';
import { triggerLightHaptic } from '../../utils/haptics';

interface HeartProps {
  saved: boolean;
  onToggle: () => void;
  darkSurface?: boolean;
  style?: ViewStyle;
  vehicleName?: string;
}

export const Heart: React.FC<HeartProps> = ({
  saved,
  onToggle,
  darkSurface = false,
  style,
  vehicleName,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    triggerLightHaptic();
    scale.value = withSequence(
      withSpring(1.24, { damping: 10, stiffness: 260 }),
      withSpring(1, { damping: 14, stiffness: 220 })
    );
    onToggle();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        saved
          ? `Xóa ${vehicleName ?? 'xe'} khỏi danh sách đã lưu`
          : `Lưu ${vehicleName ?? 'xe'}`
      }
      accessibilityState={{ selected: saved }}
      style={({ pressed }) => [
        styles.button,
        darkSurface ? styles.darkBg : styles.lightBg,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Animated.View style={animatedStyle}>
        <Ionicons
          name={saved ? 'heart' : 'heart-outline'}
          size={21}
          color={
            saved
              ? COLORS.primary
              : darkSurface
                ? COLORS.onPrimary
                : COLORS.textPrimary
          }
        />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightBg: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  darkBg: {
    backgroundColor: COLORS.glassDarkBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.glassDarkBorder,
  },
  pressed: {
    opacity: 0.8,
  },
});
