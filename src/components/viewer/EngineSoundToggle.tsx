import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { useAppStore } from '../../store/useAppStore';

interface EngineSoundToggleProps {
  profile: 'ev' | 'scooter' | 'sport';
  vehicleName: string;
}

/**
 * Ambient engine sound toggle (muted by default).
 * Uses Web Audio API gentle synthesis on Expo Web and a safe non-crashing stub on native.
 * TODO: Bundle short .mp3 engine idle loops and wire expo-audio/expo-av for native playback.
 */
export const EngineSoundToggle: React.FC<EngineSoundToggleProps> = ({
  profile,
  vehicleName,
}) => {
  const [muted, setMuted] = useState(true);
  const showToast = useAppStore((s) => s.showToast);
  const audioCtxRef = useRef<{ close: () => Promise<void> } | null>(null);

  const stopSound = () => {
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  const handleToggle = () => {
    if (!muted) {
      stopSound();
      setMuted(true);
      return;
    }

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const AudioCtx =
          (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = profile === 'ev' ? 'sine' : profile === 'sport' ? 'sawtooth' : 'triangle';
          osc.frequency.value = profile === 'ev' ? 118 : profile === 'sport' ? 76 : 64;
          gain.gain.value = profile === 'ev' ? 0.025 : 0.02;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          audioCtxRef.current = ctx;
        }
      } catch {
        // Safe fallback if browser blocks autoplay
      }
    } else {
      showToast(`Đã bật âm thanh mô phỏng cho ${vehicleName}`, 'info');
    }

    setMuted(false);
  };

  const label =
    profile === 'ev'
      ? 'Âm thanh xe điện'
      : profile === 'sport'
        ? 'Tiếng pô thể thao'
        : 'Tiếng máy nổ êm';

  return (
    <Pressable
      onPress={handleToggle}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${muted ? 'đang tắt' : 'đang phát'}`}
      accessibilityState={{ selected: !muted }}
      style={({ pressed }) => [
        styles.container,
        !muted && styles.active,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.left}>
        <Ionicons
          name={muted ? 'volume-mute-outline' : 'volume-high'}
          size={18}
          color={muted ? COLORS.textSecondary : COLORS.primary}
        />
        <View>
          <Text style={[TYPOGRAPHY.cardTitle, styles.title]}>{label}</Text>
          <Text style={TYPOGRAPHY.caption}>
            {muted ? 'Mặc định tắt tiếng · chạm để nghe thử' : 'Đang phát âm thanh studio'}
          </Text>
        </View>
      </View>
      <View style={[styles.pill, !muted && styles.pillActive]}>
        <Text
          style={[
            TYPOGRAPHY.microTag,
            { color: muted ? COLORS.textSecondary : COLORS.onPrimary },
          ]}
        >
          {muted ? 'TẮT' : 'BẬT'}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: SIZES.primaryButton,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.surface,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  active: {
    backgroundColor: COLORS.warmCream,
    borderColor: COLORS.accent,
  },
  pressed: {
    opacity: 0.85,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  title: {
    color: COLORS.textPrimary,
  },
  pill: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSubtle,
  },
  pillActive: {
    backgroundColor: COLORS.primary,
  },
});
