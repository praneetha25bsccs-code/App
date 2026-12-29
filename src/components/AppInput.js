import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  colors,
  components,
  radius,
  spacing,
  tokens,
  typography,
} from '../theme/theme';

/**
 * Shared MovingMate text input with label, focus & error styling,
 * optional password visibility toggle, and inline validation message.
 */
const AppInput = forwardRef(function AppInput(
  {
    label,
    value,
    onChangeText,
    placeholder,
    error = '',
    helperText = '',
    secureTextEntry = false,
    showPasswordToggle = false,
    labelRight = null,
    rightAccessory = null,
    containerStyle,
    editable = true,
    onFocus,
    onBlur,
    accessibilityLabel,
    ...inputProps
  },
  ref
) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isObscured = secureTextEntry && !isPasswordVisible;

  const handleFocus = (event) => {
    setIsFocused(true);
    if (onFocus) onFocus(event);
  };

  const handleBlur = (event) => {
    setIsFocused(false);
    if (onBlur) onBlur(event);
  };

  const hasRightContent = showPasswordToggle || Boolean(rightAccessory);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {(label || labelRight) ? (
        <View style={styles.labelRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {labelRight}
        </View>
      ) : null}

      <View
        style={[
          components.input.container,
          styles.inputRow,
          hasRightContent && styles.inputRowWithAccessory,
          isFocused && components.input.focused,
          Boolean(error) && components.input.error,
          !editable && styles.inputDisabled,
        ]}
      >
        <TextInput
          ref={ref}
          style={[styles.inputText, hasRightContent && styles.inputTextWithAccessory]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={components.input.placeholderColor}
          secureTextEntry={isObscured}
          editable={editable}
          onFocus={handleFocus}
          onBlur={handleBlur}
          accessibilityLabel={accessibilityLabel || label}
          {...inputProps}
        />

        {showPasswordToggle ? (
          <TouchableOpacity
            style={styles.togglePill}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            disabled={!editable}
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible
                ? `Hide ${label || 'password'}`
                : `Show ${label || 'password'}`
            }
          >
            <Text style={styles.toggleText}>
              {isPasswordVisible ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        ) : (
          rightAccessory
        )}
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
});

export default AppInput;

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs + 2,
  },
  labelRow: {
    ...components.rowBetween,
  },
  label: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputRowWithAccessory: {
    paddingRight: spacing.sm,
  },
  inputText: {
    ...components.input.text,
    flex: 1,
    paddingVertical: spacing.md,
  },
  inputTextWithAccessory: {
    paddingRight: spacing.sm,
  },
  inputDisabled: {
    backgroundColor: colors.background.subtle,
    opacity: tokens.opacity.muted,
  },
  togglePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.primary.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  errorText: {
    ...typography.styles.caption,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  helperText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    marginTop: 2,
  },
});
