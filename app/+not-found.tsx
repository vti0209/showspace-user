import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '../src/components/ui';
import { COLORS, SPACING } from '../src/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <View style={styles.screen}>
      <EmptyState
        iconName="compass-outline"
        title="Không tìm thấy trang showroom"
        description="Khám phá các showroom 3D và mẫu xe tại Đà Nẵng từ Trang chủ."
        ctaLabel="Về trang chủ"
        onCtaPress={() => router.replace('/(tabs)')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
});
