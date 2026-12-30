import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  isUtilityTransferOverdue,
  UTILITY_STATUS_META,
  UTILITY_STATUSES,
  UTILITY_TYPE_META,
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
 * Reusable card for a single utility transfer record.
 * Shows completion checkbox, utility type badge, status pill, provider details,
 * old -> new address strip, transfer date, notes, and Edit / Delete controls.
 */
export default function UtilityTransferCard({
  item,
  onToggleComplete,
  onCycleStatus,
  onEdit,
  onDelete,
}) {
  const typeMeta =
    UTILITY_TYPE_META[item.utilityType] || UTILITY_TYPE_META.other;
  const statusMeta =
    UTILITY_STATUS_META[item.status] || UTILITY_STATUS_META['not-started'];
  const isCompleted = item.status === UTILITY_STATUSES.COMPLETED;
  const overdue = isUtilityTransferOverdue(item);

  return (
    <View
      style={[
        cardStyles.default,
        styles.card,
        isCompleted && styles.cardCompleted,
        overdue && styles.cardOverdue,
      ]}
      accessibilityLabel={`${typeMeta.label} transfer with ${item.providerName}, status ${statusMeta.label}, transfer date ${formatMoveDate(item.transferDate)}`}
    >
      {/* Header: Checkbox + Type Badge + Status Pill */}
      <View style={styles.topRow}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={[
              styles.checkbox,
              isCompleted && styles.checkboxCompleted,
            ]}
            onPress={() => onToggleComplete?.(item.id)}
            hitSlop={tokens.hitSlop.md}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isCompleted }}
            accessibilityLabel={`Mark ${typeMeta.label} transfer as ${
              isCompleted ? 'incomplete' : 'completed'
            }`}
          >
            {isCompleted ? <Text style={styles.checkmark}>✓</Text> : null}
          </TouchableOpacity>

          <View style={[styles.typeBadge, { backgroundColor: typeMeta.bg }]}>
            <View style={[styles.typeDot, { backgroundColor: typeMeta.dot }]} />
            <Text style={[styles.typeLabel, { color: typeMeta.text }]}>
              {typeMeta.label}
            </Text>
          </View>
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

      {/* Provider Details */}
      <View style={styles.providerBlock}>
        <Text
          style={[
            styles.providerName,
            isCompleted && styles.providerNameCompleted,
          ]}
        >
          {item.providerName}
        </Text>

        {(item.accountNumber || item.providerPhone) ? (
          <View style={styles.detailsMetaRow}>
            {item.accountNumber ? (
              <Text style={styles.metaChip}>Acct: {item.accountNumber}</Text>
            ) : null}
            {item.providerPhone ? (
              <Text style={styles.metaChip}>Tel: {item.providerPhone}</Text>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* Old -> New Address Strip */}
      <View style={styles.addressStrip}>
        <View style={styles.addrCol}>
          <Text style={styles.microLabel}>OLD ADDRESS</Text>
          <Text style={styles.addrValue} numberOfLines={2}>
            {item.oldAddress}
          </Text>
        </View>

        <Text style={styles.addrArrow}>→</Text>

        <View style={styles.addrCol}>
          <Text style={styles.microLabel}>NEW ADDRESS</Text>
          <Text style={[styles.addrValue, styles.newAddrValue]} numberOfLines={2}>
            {item.newAddress}
          </Text>
        </View>
      </View>

      {/* Transfer Date & Notes */}
      <View style={styles.dateNotesBlock}>
        <Text
          style={[
            styles.transferDate,
            overdue && styles.transferDateOverdue,
            isCompleted && styles.transferDateCompleted,
          ]}
        >
          {overdue ? 'Overdue · ' : 'Transfer date: '}
          {formatMoveDate(item.transferDate)}
        </Text>

        {item.notes ? (
          <Text style={styles.notesText} numberOfLines={2}>
            {item.notes}
          </Text>
        ) : null}
      </View>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <Text style={styles.hintText}>Tap status to cycle stage</Text>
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
  cardCompleted: {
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
  },
  headerLeft: {
    ...components.row,
    gap: spacing.sm + 2,
    flex: 1,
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
  checkboxCompleted: {
    borderColor: colors.status.success.main,
    backgroundColor: colors.status.success.main,
  },
  checkmark: {
    color: colors.text.inverse,
    fontSize: 13,
    fontWeight: typography.weights.bold,
    lineHeight: 15,
  },
  typeBadge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
  },
  typeDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  typeLabel: {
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

  providerBlock: {
    gap: spacing.xxs + 2,
  },
  providerName: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  providerNameCompleted: {
    color: colors.text.secondary,
  },
  detailsMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaChip: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
    backgroundColor: colors.background.subtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },

  addressStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background.canvas,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  addrCol: {
    flex: 1,
    gap: 2,
  },
  microLabel: {
    ...typography.styles.overline,
    fontSize: 9,
    letterSpacing: 0.7,
    color: colors.text.tertiary,
  },
  addrValue: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  newAddrValue: {
    color: colors.text.primary,
    fontWeight: typography.weights.semibold,
  },
  addrArrow: {
    fontSize: 15,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
  },

  dateNotesBlock: {
    gap: 2,
  },
  transferDate: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  transferDateOverdue: {
    color: colors.status.error.text,
  },
  transferDateCompleted: {
    color: colors.status.success.text,
  },
  notesText: {
    ...typography.styles.caption,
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
