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
import {
  MIN_PASSWORD_LENGTH,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from '../utils/validation';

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
 * RegisterScreen
 *
 * Keyboard-friendly registration screen reusing shared AppInput and AppButton
 * components for name, email, phone, password, and confirm-password fields.
 */
export default function RegisterScreen({
  onRegister = () => {},
  onNavigateToLogin = () => {},
  onBack = null,
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    phone: false,
    password: false,
    confirmPassword: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const errors = {
    name: touched.name ? validateName(name) : '',
    email: touched.email ? validateEmail(email) : '',
    phone: touched.phone ? validatePhone(phone) : '',
    password: touched.password ? validatePassword(password) : '',
    confirmPassword: touched.confirmPassword
      ? validateConfirmPassword(confirmPassword, password)
      : '',
  };

  const clearFormError = () => {
    if (formError) setFormError('');
  };

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    setFormError('');
    setTouched({
      name: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
    });

    const validationResults = [
      { error: validateName(name), ref: nameRef },
      { error: validateEmail(email), ref: emailRef },
      { error: validatePhone(phone), ref: phoneRef },
      { error: validatePassword(password), ref: passwordRef },
      {
        error: validateConfirmPassword(confirmPassword, password),
        ref: confirmPasswordRef,
      },
    ];

    const firstInvalid = validationResults.find((item) => Boolean(item.error));
    if (firstInvalid) {
      firstInvalid.ref.current?.focus();
      return;
    }

    try {
      setIsSubmitting(true);
      await onRegister({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });
    } catch (err) {
      setFormError(
        err?.message || 'Unable to create your account right now. Please try again.'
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
                  accessibilityLabel="Go back"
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
              <Text style={styles.overline}>GET STARTED</Text>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>
                Set up your MovingMate profile to plan rooms, label boxes, and
                keep your relocation calm from day one.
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
                ref={nameRef}
                label="Full name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('name')}
                placeholder="Alex Morgan"
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => emailRef.current?.focus()}
                error={errors.name}
                editable={!isSubmitting}
              />

              <AppInput
                ref={emailRef}
                label="Email address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('email')}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => phoneRef.current?.focus()}
                error={errors.email}
                editable={!isSubmitting}
              />

              <AppInput
                ref={phoneRef}
                label="Phone number"
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('phone')}
                placeholder="+1 (555) 234-5678"
                keyboardType="phone-pad"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="tel"
                textContentType="telephoneNumber"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => passwordRef.current?.focus()}
                error={errors.phone}
                editable={!isSubmitting}
              />

              <AppInput
                ref={passwordRef}
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('password')}
                placeholder="Create a password"
                helperText={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
                secureTextEntry
                showPasswordToggle
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password-new"
                textContentType="newPassword"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                error={errors.password}
                editable={!isSubmitting}
              />

              <AppInput
                ref={confirmPasswordRef}
                label="Confirm password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('confirmPassword')}
                placeholder="Re-enter your password"
                secureTextEntry
                showPasswordToggle
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password-new"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                error={errors.confirmPassword}
                editable={!isSubmitting}
              />

              <AppButton
                title="Create Account"
                onPress={handleSubmit}
                loading={isSubmitting}
                style={styles.submitButton}
                accessibilityLabel="Create your MovingMate account"
              />
            </View>

            {/* Login Navigation Link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account?</Text>
              <TouchableOpacity
                onPress={onNavigateToLogin}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel="Navigate to log in screen"
              >
                <Text style={styles.loginLink}>Log in</Text>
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
    marginBottom: spacing.lg,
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
    marginBottom: spacing.lg,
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
  submitButton: {
    marginTop: spacing.xs,
  },

  // Footer
  footer: {
    ...components.row,
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
  footerText: {
    ...typography.styles.body,
    color: colors.text.secondary,
  },
  loginLink: {
    ...typography.styles.bodyMedium,
    color: colors.primary.main,
    fontWeight: typography.weights.semibold,
  },
});
