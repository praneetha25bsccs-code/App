import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {
  borderWidth,
  cardStyles,
  colors,
  components,
  layout,
  radius,
  shadows,
  spacing,
  tokens,
  typography,
} from '../theme/theme';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

function validateEmail(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

function validatePassword(value) {
  if (!value) {
    return 'Please enter your password.';
  }
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return '';
}

/**
 * Compact geometric MovingMate mark for auth headers.
 */
function BrandMark() {
  return (
    <View style={styles.brandMark} accessible={false}>
      <View style={styles.roof} />
      <View style={styles.houseBody}>
        <View style={styles.houseDoor} />
      </View>
    </View>
  );
}

/**
 * LoginScreen
 *
 * Keyboard-friendly sign-in screen with email & password inputs,
 * password visibility toggle, inline validation, loading-aware login
 * button, and a navigation link to Registration.
 */
export default function LoginScreen({
  onLogin = () => {},
  onNavigateToRegister = () => {},
  onBack = null,
  onForgotPassword = null,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const passwordInputRef = useRef(null);
  const emailInputRef = useRef(null);

  const emailError = touched.email ? validateEmail(email) : '';
  const passwordError = touched.password ? validatePassword(password) : '';

  const handleEmailChange = (text) => {
    setEmail(text);
    if (formError) setFormError('');
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (formError) setFormError('');
  };

  const handleBlur = (field) => {
    setFocusedField(null);
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    setFormError('');
    setTouched({ email: true, password: true });

    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);

    if (nextEmailError) {
      emailInputRef.current?.focus();
      return;
    }
    if (nextPasswordError) {
      passwordInputRef.current?.focus();
      return;
    }

    try {
      setIsSubmitting(true);
      await onLogin({
        email: email.trim().toLowerCase(),
        password,
      });
    } catch (err) {
      setFormError(
        err?.message || 'Unable to log in right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 16}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Bar */}
            <View style={styles.topBar}>
              {onBack ? (
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={onBack}
                  hitSlop={tokens.hitSlop.sm}
                  activeOpacity={tokens.opacity.pressed}
                  accessibilityRole="button"
                  accessibilityLabel="Go back to welcome screen"
                >
                  <Text style={styles.backArrow}>←</Text>
                  <Text style={styles.backText}>Back</Text>
                </TouchableOpacity>
              ) : (
                <View />
              )}

              <View style={styles.brandInline}>
                <BrandMark />
                <Text style={styles.brandText}>MovingMate</Text>
              </View>
            </View>

            {/* Heading */}
            <View style={styles.headingSection}>
              <Text style={styles.overline}>SIGN IN</Text>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>
                Log in to pick up your packing checklist, box labels, and
                moving-day plan right where you left off.
              </Text>
            </View>

            {/* Form Card */}
            <View style={styles.formCard}>
              {formError ? (
                <View
                  style={styles.errorBanner}
                  accessibilityLiveRegion="polite"
                >
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}

              {/* Email Field */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email address</Text>
                <View
                  style={[
                    components.input.container,
                    focusedField === 'email' && components.input.focused,
                    emailError && components.input.error,
                  ]}
                >
                  <TextInput
                    ref={emailInputRef}
                    style={styles.inputText}
                    value={email}
                    onChangeText={handleEmailChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => handleBlur('email')}
                    placeholder="you@example.com"
                    placeholderTextColor={components.input.placeholderColor}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    blurOnSubmit={false}
                    onSubmitEditing={() => passwordInputRef.current?.focus()}
                    editable={!isSubmitting}
                    accessibilityLabel="Email address"
                  />
                </View>
                {emailError ? (
                  <Text
                    style={styles.errorText}
                    accessibilityLiveRegion="polite"
                  >
                    {emailError}
                  </Text>
                ) : null}
              </View>

              {/* Password Field */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Password</Text>
                  {onForgotPassword ? (
                    <TouchableOpacity
                      onPress={onForgotPassword}
                      hitSlop={tokens.hitSlop.sm}
                      accessibilityRole="button"
                      accessibilityLabel="Forgot password"
                    >
                      <Text style={styles.forgotLink}>Forgot password?</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View
                  style={[
                    components.input.container,
                    styles.passwordContainer,
                    focusedField === 'password' && components.input.focused,
                    passwordError && components.input.error,
                  ]}
                >
                  <TextInput
                    ref={passwordInputRef}
                    style={[styles.inputText, styles.passwordInput]}
                    value={password}
                    onChangeText={handlePasswordChange}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => handleBlur('password')}
                    placeholder="Enter your password"
                    placeholderTextColor={components.input.placeholderColor}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="password"
                    textContentType="password"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    editable={!isSubmitting}
                    accessibilityLabel="Password"
                  />

                  <TouchableOpacity
                    style={styles.visibilityToggle}
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={tokens.hitSlop.sm}
                    activeOpacity={tokens.opacity.pressed}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    <Text style={styles.visibilityToggleText}>
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {passwordError ? (
                  <Text
                    style={styles.errorText}
                    accessibilityLiveRegion="polite"
                  >
                    {passwordError}
                  </Text>
                ) : null}
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[
                  components.button.base,
                  components.button.primary,
                  styles.loginButton,
                  isSubmitting && styles.buttonDisabled,
                ]}
                onPress={handleSubmit}
                disabled={isSubmitting}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel="Log in"
                accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
              >
                {isSubmitting ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.primary.contrast}
                  />
                ) : (
                  <Text style={styles.loginButtonText}>Log In</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Register Navigation Link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>New to MovingMate?</Text>
              <TouchableOpacity
                onPress={onNavigateToRegister}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel="Navigate to create an account"
              >
                <Text style={styles.registerLink}>Create an account</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
    maxWidth: layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },

  // Header Bar
  topBar: {
    ...components.rowBetween,
    marginBottom: spacing.xl,
  },
  backButton: {
    ...components.row,
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingRight: spacing.sm,
    minHeight: layout.minTouchTarget,
  },
  backArrow: {
    fontSize: 18,
    color: colors.primary.main,
    fontWeight: typography.weights.semibold,
  },
  backText: {
    ...typography.styles.bodyMedium,
    color: colors.primary.main,
  },
  brandInline: {
    ...components.row,
    gap: spacing.sm,
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.xs,
  },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 6.5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.primary.contrast,
    marginBottom: -0.5,
  },
  houseBody: {
    width: 11,
    height: 8,
    borderBottomLeftRadius: 1.5,
    borderBottomRightRadius: 1.5,
    backgroundColor: colors.primary.contrast,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  houseDoor: {
    width: 3.5,
    height: 4.5,
    borderTopLeftRadius: 1.5,
    borderTopRightRadius: 1.5,
    backgroundColor: colors.secondary.main,
  },
  brandText: {
    ...typography.styles.title,
    color: colors.text.primary,
  },

  // Heading
  headingSection: {
    marginBottom: spacing.xl,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.styles.h1,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.text.secondary,
  },

  // Form Card
  formCard: {
    ...cardStyles.elevated,
    gap: spacing.base,
  },
  errorBanner: {
    backgroundColor: colors.status.error.soft,
    borderColor: colors.status.error.border,
    borderWidth: borderWidth.thin,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  errorBannerText: {
    ...typography.styles.bodySmall,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
  },
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  labelRow: {
    ...components.rowBetween,
  },
  label: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  forgotLink: {
    ...typography.styles.bodySmall,
    color: colors.text.link,
    fontWeight: typography.weights.medium,
  },
  inputText: {
    ...components.input.text,
    paddingVertical: spacing.md,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.sm,
  },
  passwordInput: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  visibilityToggle: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.primary.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  visibilityToggleText: {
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

  // Action Button
  loginButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: radius.lg,
    marginTop: spacing.xs,
  },
  buttonDisabled: {
    opacity: tokens.opacity.disabled,
  },
  loginButtonText: {
    ...typography.styles.button,
    color: colors.primary.contrast,
  },

  // Footer
  footer: {
    ...components.row,
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: 'auto',
    paddingTop: spacing.xxl,
  },
  footerText: {
    ...typography.styles.body,
    color: colors.text.secondary,
  },
  registerLink: {
    ...typography.styles.bodyMedium,
    color: colors.primary.main,
    fontWeight: typography.weights.semibold,
  },
});
