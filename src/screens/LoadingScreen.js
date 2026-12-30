import React from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  colors,
  components,
  radius,
  shadows,
  spacing,
  typography,
} from '../theme/theme';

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
 * LoadingScreen
 *
 * Branded MovingMate splash/loading screen displayed while checking
 * AsyncStorage for a persisted login session at app launch.
 */
export default function LoadingScreen({
  message = 'Checking your session…',
}) {
  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <View
        style={styles.container}
        accessibilityRole="progressbar"
        accessibilityLabel={message}
        accessibilityState={{ busy: true }}
      >
        <View style={styles.centerContent}>
          <BrandMark />
          <Text style={styles.brandName}>MovingMate</Text>
          <Text style={styles.brandTagline}>Calm home relocation</Text>

          <View style={styles.loaderRow}>
            <ActivityIndicator size="small" color={colors.primary.main} />
            <Text style={styles.statusText}>{message}</Text>
          </View>
        </View>

        <Text style={styles.footerText}>Preparing your workspace</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background.canvas,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  brandMark: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.floating,
  },
  roof: {
    width: 0,
    height: 0,
    borderLeftWidth: 18,
    borderRightWidth: 18,
    borderBottomWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.primary.contrast,
    marginBottom: -1,
  },
  houseBody: {
    width: 24,
    height: 18,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.primary.contrast,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  houseDoor: {
    width: 8,
    height: 10,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: colors.secondary.main,
  },
  brandName: {
    ...typography.styles.h1,
    color: colors.text.primary,
    letterSpacing: -0.4,
  },
  brandTagline: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
  loaderRow: {
    ...components.row,
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  statusText: {
    ...typography.styles.bodySmall,
    color: colors.primary.dark,
    fontWeight: typography.weights.medium,
  },
  footerText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
});
