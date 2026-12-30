import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  borderWidth,
  cardStyles,
  colors,
  components,
  radius,
  spacing,
  tokens,
  typography,
} from '../theme/theme';
import { clampPercentage } from '../utils/dashboardHelpers';

/**
 * Reusable card surface styled with MovingMate theme presets.
 */
export function DashboardCard({
  variant = 'default',
  overline,
  title,
  subtitle,
  rightElement = null,
  onPress = null,
  style,
  contentStyle,
  accessibilityLabel,
  children,
}) {
  const preset = cardStyles[variant] || cardStyles.default;
  const isHero = variant === 'hero';
  const hasHeader = Boolean(overline || title || subtitle || rightElement);

  const innerContent = (
    <View style={[styles.cardInner, contentStyle]}>
      {hasHeader ? (
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderCopy}>
            {overline ? (
              <Text
                style={[
                  styles.overline,
                  isHero && styles.overlineInverse,
                ]}
              >
                {overline}
              </Text>
            ) : null}
            {title ? (
              <Text
                style={[
                  styles.title,
                  isHero && styles.titleInverse,
                ]}
              >
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text
                style={[
                  styles.subtitle,
                  isHero && styles.subtitleInverse,
                ]}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
          {rightElement}
        </View>
      ) : null}

      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={[preset, style]}
        onPress={onPress}
        activeOpacity={tokens.opacity.pressed}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || title}
      >
        {innerContent}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[preset, style]} accessibilityLabel={accessibilityLabel}>
      {innerContent}
    </View>
  );
}

/**
 * Reusable horizontal progress bar matching MovingMate theme tokens.
 */
export function ProgressBar({
  progress = 0,
  height = 10,
  fillColor = colors.primary.main,
  trackColor = colors.background.muted,
  style,
  accessibilityLabel = 'Relocation progress',
}) {
  const safePercent = clampPercentage(progress);

  return (
    <View
      style={[
        components.progressBar.track,
        { height, backgroundColor: trackColor },
        style,
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: safePercent }}
    >
      <View
        style={[
          components.progressBar.fill,
          {
            width: `${safePercent}%`,
            backgroundColor: fillColor,
          },
        ]}
      />
    </View>
  );
}

/**
 * Compact metric summary card for dashboard overview rows.
 */
export function StatCard({
  label,
  value,
  caption,
  accentColor = colors.primary.main,
  softColor = colors.primary.soft,
  onPress = null,
  style,
}) {
  const Wrapper = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      style={[cardStyles.compact, styles.statCard, style]}
      onPress={onPress || undefined}
      activeOpacity={onPress ? tokens.opacity.pressed : 1}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${label}: ${value}`}
    >
      <View style={[styles.statAccentBadge, { backgroundColor: softColor }]}>
        <View style={[styles.statDot, { backgroundColor: accentColor }]} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
      {caption ? (
        <Text style={styles.statCaption} numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </Wrapper>
  );
}

/**
 * Pressable quick-action card for core MovingMate relocation shortcuts.
 */
export function QuickActionCard({
  badgeText,
  title,
  subtitle,
  accentColor = colors.primary.main,
  softColor = colors.primary.soft,
  onPress,
  style,
}) {
  return (
    <TouchableOpacity
      style={[cardStyles.default, styles.quickActionCard, style]}
      onPress={onPress}
      activeOpacity={tokens.opacity.pressed}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle || ''}`}
    >
      <View style={styles.quickActionTopRow}>
        <View style={[styles.actionIconBox, { backgroundColor: softColor }]}>
          <Text style={[styles.actionBadgeText, { color: accentColor }]}>
            {badgeText}
          </Text>
        </View>
        <Text style={styles.actionChevron}>→</Text>
      </View>

      <Text style={styles.actionTitle} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.actionSubtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

/**
 * Toggleable relocation milestone row used inside the progress card.
 */
export function MilestoneRow({
  title,
  category,
  completed = false,
  onToggle,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.milestoneRow,
        completed && styles.milestoneRowCompleted,
      ]}
      onPress={onToggle}
      activeOpacity={tokens.opacity.pressed}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: completed }}
      accessibilityLabel={title}
    >
      <View
        style={[
          styles.checkbox,
          completed && styles.checkboxChecked,
        ]}
      >
        {completed ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>

      <View style={styles.milestoneCopy}>
        <Text
          style={[
            styles.milestoneTitle,
            completed && styles.milestoneTitleCompleted,
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {category ? (
          <Text style={styles.milestoneCategory}>{category}</Text>
        ) : null}
      </View>

      <View
        style={[
          styles.milestoneTag,
          completed ? styles.tagDone : styles.tagPending,
        ]}
      >
        <Text
          style={[
            styles.milestoneTagText,
            completed ? styles.tagDoneText : styles.tagPendingText,
          ]}
        >
          {completed ? 'Done' : 'To do'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default DashboardCard;

const styles = StyleSheet.create({
  cardInner: {
    gap: spacing.md,
  },
  cardHeader: {
    ...components.rowBetween,
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  cardHeaderCopy: {
    flex: 1,
    gap: 2,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  overlineInverse: {
    color: colors.primary.soft,
  },
  title: {
    ...typography.styles.h3,
    color: colors.text.primary,
  },
  titleInverse: {
    color: colors.primary.contrast,
  },
  subtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
  subtitleInverse: {
    color: colors.primary.soft,
  },

  // StatCard
  statCard: {
    flex: 1,
    minWidth: 96,
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  statAccentBadge: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  statValue: {
    ...typography.styles.h2,
    color: colors.text.primary,
  },
  statLabel: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  statCaption: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },

  // QuickActionCard
  quickActionCard: {
    flex: 1,
    minWidth: '46%',
    gap: spacing.sm,
    padding: spacing.base,
  },
  quickActionTopRow: {
    ...components.rowBetween,
  },
  actionIconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBadgeText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.4,
  },
  actionChevron: {
    fontSize: 16,
    color: colors.text.tertiary,
    fontWeight: typography.weights.semibold,
  },
  actionTitle: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  actionSubtitle: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    lineHeight: 16,
  },

  // MilestoneRow
  milestoneRow: {
    ...components.row,
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background.canvas,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
  },
  milestoneRowCompleted: {
    backgroundColor: colors.status.success.soft,
    borderColor: colors.status.success.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: borderWidth.medium,
    borderColor: colors.border.strong,
    backgroundColor: colors.background.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    borderColor: colors.status.success.main,
    backgroundColor: colors.status.success.main,
  },
  checkmark: {
    color: colors.text.inverse,
    fontSize: 13,
    fontWeight: typography.weights.bold,
    lineHeight: 16,
  },
  milestoneCopy: {
    flex: 1,
    gap: 1,
  },
  milestoneTitle: {
    ...typography.styles.bodyMedium,
    color: colors.text.primary,
    fontSize: 14,
  },
  milestoneTitleCompleted: {
    color: colors.status.success.text,
    textDecorationLine: 'line-through',
  },
  milestoneCategory: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  milestoneTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
  },
  tagDone: {
    backgroundColor: colors.background.surface,
  },
  tagPending: {
    backgroundColor: colors.background.subtle,
  },
  milestoneTagText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  tagDoneText: {
    color: colors.status.success.text,
  },
  tagPendingText: {
    color: colors.text.secondary,
  },
});
