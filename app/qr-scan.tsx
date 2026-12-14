import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { Badge, Button, Card, Input } from '../src/components/ui';
import { SHOWROOMS } from '../src/data/showrooms';
import { useAppStore } from '../src/store/useAppStore';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../src/theme';

function parseShowroomRoute(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  // Accept showspace://showroom/sr-haichau-1 or /showroom/sr-haichau-1 or raw id
  const match = cleaned.match(/showroom\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) return match[1];

  const direct = SHOWROOMS.find(
    (s) => s.id.toLowerCase() === cleaned.toLowerCase()
  );
  return direct ? direct.id : null;
}

export default function QrScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const showToast = useAppStore((s) => s.showToast);

  const [permission, requestPermission] = useCameraPermissions();
  const [linkInput, setLinkInput] = useState('showspace://showroom/sr-haichau-1');
  const [scannedOnce, setScannedOnce] = useState(false);

  const openShowroom = (rawOrId: string) => {
    const resolvedId = parseShowroomRoute(rawOrId);
    if (!resolvedId) {
      showToast('Liên kết showroom không hợp lệ. Hãy thử sr-haichau-1 hoặc chọn mẫu bên dưới.', 'warning');
      return;
    }
    router.replace(`/showroom/${resolvedId}`);
  };

  const canRenderCamera =
    Platform.OS !== 'web' && permission?.granted === true;

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top, height: SIZES.topAppBar + insets.top },
        ]}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          accessibilityRole="button"
          accessibilityLabel="Đóng trình quét QR"
          style={styles.iconBtn}
        >
          <Ionicons name="close" size={22} color={COLORS.textPrimary} />
        </Pressable>
        <Text style={TYPOGRAPHY.cardTitle}>Vào Showroom 3D bằng QR / Link</Text>
        <View style={styles.iconBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Camera Preview or Graceful Fallback */}
        <View style={styles.cameraFrame}>
          {canRenderCamera ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => {
                if (scannedOnce) return;
                setScannedOnce(true);
                openShowroom(data);
              }}
            />
          ) : (
            <View style={styles.cameraFallback}>
              <View style={styles.scanReticle}>
                <Ionicons name="qr-code-outline" size={52} color={COLORS.teal} />
              </View>
              <Badge
                tone="darkGlass"
                iconName="videocam-off-outline"
                label={
                  Platform.OS === 'web'
                    ? 'HỖ TRỢ TRÊN WEB'
                    : 'CẦN QUYỀN CAMERA'
                }
              />
              <Text style={[TYPOGRAPHY.bodyText, styles.fallbackText]}>
                {Platform.OS === 'web'
                  ? 'Quét mã QR bằng camera hoạt động trên điện thoại. Bạn có thể nhập link Zalo/ShowSpace hoặc chọn showroom mẫu bên dưới.'
                  : 'Cấp quyền camera để quét mã QR tại showroom, hoặc nhập liên kết bên dưới.'}
              </Text>
              {Platform.OS !== 'web' && !permission?.granted && (
                <Button
                  label="Cấp quyền Camera"
                  variant="accent"
                  compact
                  iconName="camera-outline"
                  onPress={() => requestPermission()}
                />
              )}
            </View>
          )}
        </View>

        {/* Enter Link Fallback */}
        <Card style={styles.linkCard}>
          <Text style={TYPOGRAPHY.cardTitle}>Nhập liên kết Zalo hoặc Deep Link</Text>
          <Text style={TYPOGRAPHY.caption}>
            Hỗ trợ định dạng showspace://showroom/:id hoặc mã showroom
          </Text>
          <Input
            leftIcon="link-outline"
            value={linkInput}
            onChangeText={setLinkInput}
            onClear={() => setLinkInput('')}
            placeholder="showspace://showroom/sr-haichau-1"
            autoCapitalize="none"
          />
          <Button
            label="Mở link showroom 3D"
            onPress={() => openShowroom(linkInput)}
            fullWidth
            iconName="cube-outline"
          />
        </Card>

        {/* One-Tap Demo Showrooms */}
        <Card style={styles.demoCard}>
          <Text style={TYPOGRAPHY.cardTitle}>Link QR showroom 3D mẫu trên toàn quốc</Text>
          {SHOWROOMS.slice(0, 5).map((sr) => (
            <Pressable
              key={sr.id}
              onPress={() => openShowroom(sr.id)}
              accessibilityRole="button"
              accessibilityLabel={`Mở showroom mẫu ${sr.name}`}
              style={styles.demoRow}
            >
              <View style={styles.demoInfo}>
                <Text style={TYPOGRAPHY.cardTitle}>{sr.name}</Text>
                <Text style={TYPOGRAPHY.caption}>
                  {sr.district}, {sr.city} · showspace://showroom/{sr.id}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
            </Pressable>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: SIZES.hairline,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: SPACING.screenPadding,
    gap: SPACING.md,
  },
  cameraFrame: {
    height: 230,
    borderRadius: RADIUS.viewport3D,
    overflow: 'hidden',
    backgroundColor: COLORS.viewport3DBg,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.neonTeal,
  },
  cameraFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  scanReticle: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.card,
    borderWidth: 2,
    borderColor: COLORS.teal,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    color: COLORS.whiteSoft,
    textAlign: 'center',
  },
  linkCard: {
    gap: SPACING.sm + 2,
  },
  demoCard: {
    gap: SPACING.sm,
  },
  demoRow: {
    minHeight: SIZES.primaryButton,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs + 2,
    borderTopWidth: SIZES.hairline,
    borderTopColor: COLORS.borderAlt,
  },
  demoInfo: {
    flex: 1,
    gap: 2,
  },
});
