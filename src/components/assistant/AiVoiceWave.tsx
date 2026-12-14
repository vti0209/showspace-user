import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS, RADIUS } from '../../theme';

interface AiVoiceWaveProps {
  active: boolean;
  tone?: 'light' | 'primary' | 'teal';
}

const BAR_CONFIGS = [
  { delay: 0, peak: 14, min: 4 },
  { delay: 90, peak: 18, min: 6 },
  { delay: 180, peak: 12, min: 4 },
  { delay: 260, peak: 16, min: 5 },
];

const WaveBar: React.FC<{
  active: boolean;
  delay: number;
  peak: number;
  min: number;
  color: string;
}> = ({ active, delay, peak, min, color }) => {
  const height = useSharedValue(min);

  useEffect(() => {
    if (active) {
      height.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(peak, {
              duration: 260,
              easing: Easing.inOut(Easing.ease),
            }),
            withTiming(min, {
              duration: 260,
              easing: Easing.inOut(Easing.ease),
            })
          ),
          -1,
          false
        )
      );
    } else {
      height.value = withTiming(min, { duration: 160 });
    }
  }, [active, delay, height, min, peak]);

  const animStyle = useAnimatedStyle(() => ({
    height: height.value,
  }));

  return (
    <Animated.View style={[styles.bar, { backgroundColor: color }, animStyle]} />
  );
};

export const AiVoiceWave: React.FC<AiVoiceWaveProps> = ({
  active,
  tone = 'light',
}) => {
  const barColor =
    tone === 'light'
      ? COLORS.onPrimary
      : tone === 'teal'
        ? COLORS.tealDeep
        : COLORS.primary;

  return (
    <View style={styles.row} pointerEvents="none">
      {BAR_CONFIGS.map((cfg, idx) => (
        <WaveBar
          key={`wave-${idx}`}
          active={active}
          delay={cfg.delay}
          peak={cfg.peak}
          min={cfg.min}
          color={barColor}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2.5,
    height: 18,
  },
  bar: {
    width: 3,
    borderRadius: RADIUS.pill,
  },
});
