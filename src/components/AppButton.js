import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import {
  colors,
  components,
  radius,
  tokens,
  typography,
} from '../theme/theme';

const VARIANT_STYLES = {
  primary: components.button.primary,
  secondary: components.button.secondary,
  soft: components.button.soft,
  outline: components.button.outline,
  ghost: components.button.ghost,
};

const TEXT_COLORS = {
  primary: colors.primary.contrast,
  secondary: colors.secondary.contrast,
  soft: colors.primary.dark,
  outline: colors.primary.main,
  ghost: colors.primary.main,
};

/**
 * Shared MovingMate button supporting theme variants, sizes, and loading state.
 */
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const isDisabled = disabled || loading;
  const variantStyle = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const labelColor = TEXT_COLORS[variant] || TEXT_COLORS.primary;

  return (
    <TouchableOpacity
      style={[
        components.button.base,
        variantStyle,
        size === 'sm' ? components.button.small : styles.sizeMd,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={tokens.opacity.pressed}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <Text
          style={[
            size === 'sm' ? typography.styles.buttonSmall : typography.styles.button,
            { color: labelColor },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  sizeMd: {
    minHeight: 52,
    borderRadius: radius.lg,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: tokens.opacity.disabled,
  },
});
