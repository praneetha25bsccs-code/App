import React from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  borderWidth,
  colors,
  components,
  layout,
  radius,
  shadows,
  spacing,
  tokens,
  typography,
} from '../theme/theme';

const WELCOME_ILLUSTRATION = require('../../assets/images/welcome-moving.jpg');

const HIGHLIGHTS = [
  { key: 'checklist', label: 'Smart Checklist', dotColor: colors.primary.main },
  { key: 'boxes', label: 'Box Tracker', dotColor: colors.secondary.main },
  { key: 'timeline', label: 'Move Timeline', dotColor: colors.accent.slate },
];

/**
 * Minimal geometric house mark representing MovingMate branding.
 */
function BrandMark() {
  return (
    <View style={styles.brandMarkContainer} accessible={false}>
      <View style={styles.roof} />
      <View style={styles.houseBody}>
        <View style={styles.houseDoor} />
      </View>
    </View>
  );
}

/**
 * WelcomeScreen
 *
 * Landing screen introducing MovingMate branding, relocation tagline,
 * custom calming moving illustration, and Login / Register actions.
 */
export default function WelcomeScreen({
  onLogin = () => {},
  onRegister = () => {},
}) {
  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Branding Bar */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <BrandMark />
            <View>
              <Text style={styles.brandName}>MovingMate</Text>
              <Text style={styles.brandSub}>Home Relocation</Text>
            </View>
          </View>

          <View style={styles.headerPill}>
            <Text style={styles.headerPillText}>Calm Moves</Text>
          </View>
        </View>

        {/* Hero Moving Illustration */}
        <View style={styles.illustrationSection}>
          <View style={styles.illustrationFrame}>
            <Image
              source={WELCOME_ILLUSTRATION}
              style={styles.illustration}
              resizeMode="contain"
              accessibilityLabel="Illustration of a cozy home, moving van, stacked boxes, and a houseplant"
            />
          </View>
        </View>

        {/* Relocation Tagline & Copy */}
        <View style={styles.copySection}>
          <Text style={styles.overline}>YOUR RELOCATION COMPANION</Text>
          <Text style={styles.headline}>
            Move with clarity,{'\n'}settle with calm.
          </Text>
          <Text style={styles.subtitle}>
            Organize rooms, label every box, and keep moving day running
            smoothly — all in one serene workspace.
          </Text>

          {/* Subtle Feature Highlights */}
          <View style={styles.highlightsRow}>
            {HIGHLIGHTS.map((item) => (
              <View key={item.key} style={styles.highlightChip}>
                <View
                  style={[
                    styles.highlightDot,
                    { backgroundColor: item.dotColor },
                  ]}
                />
                <Text style={styles.highlightLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Primary & Secondary Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[components.button.base, components.button.primary, styles.fullWidthButton]}
            onPress={onRegister}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Register for a new MovingMate account"
          >
            <Text style={styles.primaryButtonText}>Create Account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[components.button.base, components.button.outline, styles.fullWidthButton]}
            onPress={onLogin}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Log in to your existing MovingMate account"
          >
            <Text style={styles.secondaryButtonText}>Log In</Text>
          </TouchableOpacity>

          <Text style={styles.footerNote}>
            Take the stress out of every step home.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
    justifyContent: 'space-between',
    maxWidth: layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },

  // Branding Header
  header: {
    ...components.rowBetween,
    marginBottom: spacing.lg,
  },
  brandRow: {
    ...components.row,
    gap: spacing.md,
  },
  brandMarkContainer: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.xs,
  },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 11,
    borderRightWidth: 11,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.primary.contrast,
    marginBottom: -1,
  },
  houseBody: {
    width: 15,
    height: 11,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: colors.primary.contrast,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  houseDoor: {
    width: 5,
    height: 6,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    backgroundColor: colors.secondary.main,
  },
  brandName: {
    ...typography.styles.h3,
    color: colors.text.primary,
    lineHeight: 22,
  },
  brandSub: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    marginTop: 1,
  },
  headerPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
  },
  headerPillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },

  // Illustration
  illustrationSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.sm,
  },
  illustrationFrame: {
    width: '100%',
    aspectRatio: 4 / 3,
    maxHeight: 290,
    borderRadius: radius.xxl,
    overflow: 'hidden',
    backgroundColor: colors.background.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },

  // Tagline Copy
  copySection: {
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    marginTop: spacing.base,
    marginBottom: spacing.xl,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
    marginBottom: spacing.sm,
  },
  headline: {
    ...typography.styles.h1,
    fontSize: 30,
    lineHeight: 37,
    textAlign: 'center',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.text.secondary,
    textAlign: 'center',
    maxWidth: 340,
    marginBottom: spacing.lg,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  highlightChip: {
    ...components.chip.base,
    backgroundColor: colors.background.surface,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    ...shadows.xs,
  },
  highlightDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  highlightLabel: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },

  // Actions
  actionsSection: {
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  fullWidthButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: radius.lg,
  },
  primaryButtonText: {
    ...typography.styles.button,
    color: colors.primary.contrast,
  },
  secondaryButtonText: {
    ...typography.styles.button,
    color: colors.primary.main,
  },
  footerNote: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
