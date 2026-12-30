import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ADDRESS_CATEGORY_META,
  CHANGE_STATUS_META,
  CHANGE_STATUSES,
  isAddressChangeOverdue,
  REMINDER_OPTION_META,
  REMINDER_OPTIONS,
} from '../models';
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
import { formatMoveDate } from '../utils/dashboardHelpers';

/**
 * Reusable card for a single address-change reminder item.
 * Shows provider name, category badge, interactive status pill,
 * deadline, reminder option, reference/notes, and Edit / Delete controls.
 */
export default function AddressChangeCard({
  item,
  onCycleStatus,
  onEdit,
  onDelete,
}) {
  const categoryMeta =
    ADDRESS_CATEGORY_META[item.category] || ADDRESS_CATEGORY_META.postal;
  const statusMeta =
    CHANGE_STATUS_META[item.status] || CHANGE_STATUS_META['not-started'];
  const reminderMeta =
    REMINDER_OPTION_META[item.reminderOption] || REMINDER_OPTION_META.none;
  const overdue = isAddressChangeOverdue(item);
  const isUpdated = item.status === CHANGE_STATUSES.UPDATED;

  return (
    <View
      style={[
        cardStyles.default,
        styles.card,
        isUpdated && styles.cardUpdated,
        overdue && styles.cardOverdue,
      ]}
      accessibilityLabel={`${item.providerName}, ${categoryMeta.label}, status ${statusMeta.label}, deadline ${formatMoveDate(item.deadline)}`}
    >
      {/* Category + Status Row */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: categoryMeta.bg },
          ]}
        >
          <View
            style={[
              styles.categoryDot,
              { backgroundColor: categoryMeta.dot },
            ]}
          />
          <Text style={[styles.categoryText, { color: categoryMeta.text }]}>
            {categoryMeta.label}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.statusPill,
            {
              backgroundColor: statusMeta.bg,
              borderColor: statusMeta.border,
            },
          ]}
          onPress={() => onCycleStatus?.(item.id)}
          hitSlop={tokens.hitSlop.sm}
          activeOpacity={tokens.opacity.pressed}
          accessibilityRole="button"
          accessibilityLabel={`Change status for ${item.providerName}, currently ${statusMeta.label}`}
        >
          <Text style={[styles.statusText, { color: statusMeta.text }]}>
            {statusMeta.label}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Provider Name & Address Summary */}
      <View style={styles.body}>
        <Text
          style={[
            styles.providerName,
            isUpdated && styles.providerNameUpdated,
          ]}
        >
          {item.providerName}
        </Text>

        <Text style={styles.addressLine} numberOfLines={2}>
          To: {item.newAddress}
        </Text>

        {item.notes ? (
          <Text style={styles.notesText} numberOfLines={2}>
            {item.notes}
          </Text>
        ) : null}

        {item.referenceNumber ? (
          <Text style={styles.refText}>Ref: {item.referenceNumber}</Text>
        ) : null}
      </View>

      {/* Deadline & Reminder Strip */}
      <View style={styles.metaStrip}>
        <View style={styles.metaItem}>
          <Text
            style={[
              styles.deadlineText,
              overdue && styles.deadlineOverdue,
              isUpdated && styles.deadlineUpdated,
            ]}
          >
            {overdue ? 'Overdue · ' : 'Due '}
            {formatMoveDate(item.deadline)}
          </Text>
        </View>

        <View
          style={[
            styles.reminderBadge,
            item.reminderOption === REMINDER_OPTIONS.NONE &&
              styles.reminderBadgeOff,
          ]}
        >
          <Text
            style={[
              styles.reminderText,
              item.reminderOption === REMINDER_OPTIONS.NONE &&
                styles.reminderTextOff,
            ]}
          >
            {item.reminderOption === REMINDER_OPTIONS.NONE
              ? 'No reminder'
              : `Remind: ${reminderMeta.shortLabel}`}
          </Text>
        </View>
      </View>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <Text style={styles.hintText}>Tap status pill to update</Text>
        <View style={styles.actionGroup}>
          <TouchableOpacity
            onPress={() => onEdit?.(item)}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.providerName}`}
          >
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete?.(item)}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.providerName}`}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm + 2,
    padding: spacing.base,
  },
  cardUpdated: {
    backgroundColor: colors.background.elevated,
    borderColor: colors.status.success.border,
    opacity: 0.94,
  },
  cardOverdue: {
    borderColor: colors.status.error.border,
  },

  topRow: {
    ...components.rowBetween,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  categoryBadge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  categoryText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  statusPill: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: borderWidth.thin,
  },
  statusText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.bold,
  },

  body: {
    gap: spacing.xxs + 1,
  },
  providerName: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  providerNameUpdated: {
    color: colors.text.secondary,
  },
  addressLine: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
  notesText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  refText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },

  metaStrip: {
    ...components.rowBetween,
    gap: spacing.sm,
    flexWrap: 'wrap',
    paddingTop: spacing.xs,
  },
  metaItem: {
    flex: 1,
    minWidth: 140,
  },
  deadlineText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  deadlineOverdue: {
    color: colors.status.error.text,
    fontWeight: typography.weights.semibold,
  },
  deadlineUpdated: {
    color: colors.text.tertiary,
  },
  reminderBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.accent.honeySoft,
  },
  reminderBadgeOff: {
    backgroundColor: colors.background.subtle,
  },
  reminderText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    color: colors.status.warning.text,
  },
  reminderTextOff: {
    color: colors.text.tertiary,
  },

  footer: {
    ...components.rowBetween,
    paddingTop: spacing.xs + 2,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border.subtle,
  },
  hintText: {
    ...typography.styles.caption,
    fontSize: 11,
    color: colors.text.tertiary,
  },
  actionGroup: {
    ...components.row,
    gap: spacing.base,
  },
  editText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.main,
  },
  deleteText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.status.error.text,
  },
});
