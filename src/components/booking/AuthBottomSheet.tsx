import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { COLORS, SPACING, TYPOGRAPHY } from '../../theme';
import { BottomSheet, Button, Chip, Input } from '../ui';

export const AuthBottomSheet: React.FC = () => {
  const authSheetOpen = useAppStore((s) => s.authSheetOpen);
  const pendingBooking = useAppStore((s) => s.pendingBooking);
  const closeAuthSheet = useAppStore((s) => s.closeAuthSheet);
  const signInMock = useAppStore((s) => s.signInMock);

  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [name, setName] = useState('Văn Tiết');
  const [contact, setContact] = useState('vantiet@hosapitech.vn');

  return (
    <BottomSheet visible={authSheetOpen} onClose={closeAuthSheet}>
      <View style={styles.container}>
        <Text style={TYPOGRAPHY.microTag}>
          {pendingBooking ? 'ĐĂNG NHẬP ĐỂ TIẾP TỤC ĐẶT LỊCH' : 'TÀI KHOẢN SHOWSPACE'}
        </Text>
        <Text style={TYPOGRAPHY.sectionTitle}>
          {mode === 'signup' ? 'Tạo hồ sơ khách hàng' : 'Chào mừng trở lại'}
        </Text>
        <Text style={TYPOGRAPHY.bodyText}>
          {pendingBooking
            ? 'Chỉ một bước nhanh để đại lý xác nhận khung giờ tư vấn cho bạn.'
            : 'Lưu xe yêu thích, so sánh thông số và quản lý lịch hẹn với đại lý.'}
        </Text>

        <View style={styles.modeRow}>
          <Chip
            label="Đăng ký"
            selected={mode === 'signup'}
            onPress={() => setMode('signup')}
          />
          <Chip
            label="Đăng nhập"
            selected={mode === 'login'}
            onPress={() => setMode('login')}
          />
        </View>

        {mode === 'signup' && (
          <View style={styles.field}>
            <Text style={TYPOGRAPHY.caption}>Họ và tên</Text>
            <Input
              leftIcon="person-outline"
              value={name}
              onChangeText={setName}
              placeholder="Tên của bạn"
            />
          </View>
        )}

        <View style={styles.field}>
          <Text style={TYPOGRAPHY.caption}>Email hoặc số điện thoại</Text>
          <Input
            leftIcon="mail-outline"
            value={contact}
            onChangeText={setContact}
            placeholder="ban@example.com hoặc 0905..."
            autoCapitalize="none"
          />
        </View>

        <Button
          label={
            pendingBooking
              ? mode === 'signup'
                ? 'Đăng ký & Tiếp tục đặt lịch'
                : 'Đăng nhập & Tiếp tục đặt lịch'
              : mode === 'signup'
                ? 'Đăng ký'
                : 'Đăng nhập'
          }
          onPress={() => signInMock(name, contact)}
          fullWidth
          iconName="arrow-forward-circle-outline"
        />

        <Text style={[TYPOGRAPHY.caption, styles.footnote]}>
          Xem showroom 3D không bao giờ yêu cầu tạo tài khoản.
        </Text>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm + 4,
  },
  modeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  field: {
    gap: SPACING.xs,
  },
  footnote: {
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
});
