import React, { useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { AppButton, AppInput } from '../components';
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
import { validateLoginForm } from '../utils/validation';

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
 * Keyboard-friendly sign-in screen reusing shared AppInput, AppButton,
 * and reusable authentication validation utilities.
 */
export default function LoginScreen({
  onLogin = () => {},
  onNavigateToRegister = () => {},
  onBack = null,
  onForgotPassword = null,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  const validation = validateLoginForm({ email, password });
  const emailError = touched.email ? validation.errors.email : '';
  const passwordError = touched.password ? validation.errors.password : '';

  const clearFormError = () => {
    if (formError) setFormError('');
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    setFormError('');
    setTouched({ email: true, password: true });

    const result = validateLoginForm({ email, password });
    if (!result.isValid) {
      setFormError('Please fix the highlighted fields to continue.');
      const fieldRefs = {
        email: emailInputRef,
        password: passwordInputRef,
      };
      fieldRefs[result.firstErrorField]?.current?.focus();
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

              <AppInput
                ref={emailInputRef}
                label="Email address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  clearFormError();
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                error={emailError}
                editable={!isSubmitting}
              />

              <AppInput
                ref={passwordInputRef}
                label="Password"
                labelRight={
                  onForgotPassword ? (
                    <TouchableOpacity
                      onPress={onForgotPassword}
                      hitSlop={tokens.hitSlop.sm}
                      accessibilityRole="button"
                      accessibilityLabel="Forgot password"
                    >
                      <Text style={styles.forgotLink}>Forgot password?</Text>
                    </TouchableOpacity>
                  ) : null
                }
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  clearFormError();
                }}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, password: true }))
                }
                placeholder="Enter your password"
                secureTextEntry
                showPasswordToggle
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                error={passwordError}
                editable={!isSubmitting}
              />

              <AppButton
                title="Log In"
                onPress={handleSubmit}
                loading={isSubmitting}
                style={styles.loginButton}
              />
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
  forgotLink: {
    ...typography.styles.bodySmall,
    color: colors.text.link,
    fontWeight: typography.weights.medium,
  },
  loginButton: {
    marginTop: spacing.xs,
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
