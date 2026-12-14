import React from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

interface InputProps extends TextInputProps {
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onClear?: () => void;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  leftIcon = 'search',
  value,
  onClear,
  containerStyle,
  style,
  placeholderTextColor = COLORS.textSecondary,
  ...rest
}) => {
  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Ionicons
        name={leftIcon}
        size={18}
        color={COLORS.textSecondary}
        style={styles.leftIcon}
      />
      <TextInput
        value={value}
        placeholderTextColor={placeholderTextColor}
        style={[TYPOGRAPHY.bodyText, styles.input, style]}
        {...rest}
      />
      {Boolean(value) && onClear && (
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Xóa nội dung"
          style={styles.clearBtn}
        >
          <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    height: SIZES.input,
    borderRadius: RADIUS.input,
    backgroundColor: COLORS.surface,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: SPACING.md - 2,
    paddingRight: SPACING.xs,
  },
  leftIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    color: COLORS.textPrimary,
  },
  clearBtn: {
    width: SIZES.iconButton,
    height: SIZES.iconButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
