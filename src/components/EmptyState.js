import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  borderWidth,
  colors,
  radius,
  spacing,
  tokens,
  typography,
} from '../theme/theme';

/**
 * Reusable calm empty-state card with badge label, title, supporting text,
 * and an optional recovery action button.
 */
export default function EmptyState({
  badge = '0',
  title = 'Nothing here yet',
  subtitle = 'Adjust your search or filters to view more items.',
  actionLabel = null,
  onAction = null,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge}</Text>
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={onAction}
          activeOpacity={tokens.opacity.pressed}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.lg,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
  },
  badgeText: {
    ...typography.styles.title,
    color: colors.primary.dark,
    fontWeight: typography.weights.bold,
  },
  title: {
    ...typography.styles.title,
    color: colors.text.primary,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  actionButton: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
  },
  actionText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
});
