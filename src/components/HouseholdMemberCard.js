import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getMemberInitials,
  MEMBER_ROLE_META,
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
import { ProgressBar } from './DashboardCard';

/**
 * Reusable household member card showing contact details, role badge,
 * responsibility progress, assigned task list with status toggles,
 * and Share / Assign / Edit / Delete actions.
 */
export default function HouseholdMemberCard({
  member,
  responsibilities,
  onToggleTask,
  onAssignTasks,
  onShare,
  onEdit,
  onDelete,
}) {
  const roleMeta = MEMBER_ROLE_META[member.role] || MEMBER_ROLE_META.other;
  const { assignedTasks, total, completed, pending, percentage } =
    responsibilities;

  return (
    <View style={[cardStyles.default, styles.card]}>
      {/* Member Header */}
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: roleMeta.bg }]}>
          <Text style={[styles.avatarText, { color: roleMeta.text }]}>
            {getMemberInitials(member.name)}
          </Text>
        </View>

        <View style={styles.headerCopy}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {member.name}
            </Text>
            <View style={[styles.roleBadge, { backgroundColor: roleMeta.bg }]}>
              <Text style={[styles.roleText, { color: roleMeta.text }]}>
                {roleMeta.label}
              </Text>
            </View>
          </View>

          {member.phone ? (
            <Text style={styles.contactText} numberOfLines={1}>
              {member.phone}
            </Text>
          ) : null}
          {member.email ? (
            <Text style={styles.contactText} numberOfLines={1}>
              {member.email}
            </Text>
          ) : null}
        </View>
      </View>

      {member.notes ? (
        <Text style={styles.notesText}>{member.notes}</Text>
      ) : null}

      {/* Responsibility Progress */}
      <View style={styles.progressBox}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>
            {total === 0
              ? 'No tasks assigned yet'
              : `${completed} of ${total} tasks done`}
          </Text>
          <Text style={styles.progressMeta}>
            {pending > 0 ? `${pending} pending` : total > 0 ? 'All done' : '0%'}
          </Text>
        </View>

        {total > 0 ? (
          <ProgressBar
            progress={percentage}
            height={7}
            fillColor={
              percentage === 100
                ? colors.status.success.main
                : colors.primary.main
            }
            accessibilityLabel={`${member.name} task completion ${percentage} percent`}
          />
        ) : null}
      </View>

      {/* Assigned Tasks Preview */}
      {assignedTasks.length > 0 ? (
        <View style={styles.taskList}>
          {assignedTasks.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={[
                styles.taskRow,
                task.isCompleted && styles.taskRowDone,
              ]}
              onPress={() => onToggleTask?.(task.id)}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: task.isCompleted }}
              accessibilityLabel={`${task.title}, ${
                task.isCompleted ? 'completed' : 'pending'
              }`}
            >
              <View
                style={[
                  styles.taskCheckbox,
                  task.isCompleted && styles.taskCheckboxDone,
                ]}
              >
                {task.isCompleted ? (
                  <Text style={styles.taskCheckmark}>✓</Text>
                ) : null}
              </View>

              <Text
                style={[
                  styles.taskTitle,
                  task.isCompleted && styles.taskTitleDone,
                ]}
                numberOfLines={1}
              >
                {task.title}
              </Text>

              <View
                style={[
                  styles.taskStatusPill,
                  task.isCompleted
                    ? styles.statusDonePill
                    : styles.statusPendingPill,
                ]}
              >
                <Text
                  style={[
                    styles.taskStatusText,
                    task.isCompleted
                      ? styles.statusDoneText
                      : styles.statusPendingText,
                  ]}
                >
                  {task.isCompleted ? 'Done' : 'Pending'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      {/* Card Footer Actions */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <TouchableOpacity
            style={styles.assignButton}
            onPress={() => onAssignTasks?.(member)}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel={`Assign tasks to ${member.name}`}
          >
            <Text style={styles.assignButtonText}>Assign tasks</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={() => onShare?.(member)}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel={`Share task list with ${member.name}`}
          >
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerRight}>
          <TouchableOpacity
            onPress={() => onEdit?.(member)}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
          >
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onDelete?.(member)}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
          >
            <Text style={styles.deleteText}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.base,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.styles.title,
    fontWeight: typography.weights.bold,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    ...components.row,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  name: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  roleBadge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  roleText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  contactText: {
    ...typography.styles.caption,
    color: colors.text.secondary,
  },
  notesText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },

  progressBox: {
    gap: spacing.xs + 2,
    backgroundColor: colors.background.canvas,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
  },
  progressHeader: {
    ...components.rowBetween,
  },
  progressTitle: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  progressMeta: {
    ...typography.styles.caption,
    color: colors.text.secondary,
  },

  taskList: {
    gap: spacing.xs + 2,
  },
  taskRow: {
    ...components.row,
    gap: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.background.surface,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
  },
  taskRowDone: {
    backgroundColor: colors.status.success.soft,
    borderColor: colors.status.success.border,
  },
  taskCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: borderWidth.medium,
    borderColor: colors.border.strong,
    backgroundColor: colors.background.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCheckboxDone: {
    borderColor: colors.status.success.main,
    backgroundColor: colors.status.success.main,
  },
  taskCheckmark: {
    color: colors.text.inverse,
    fontSize: 11,
    fontWeight: typography.weights.bold,
    lineHeight: 13,
  },
  taskTitle: {
    ...typography.styles.bodySmall,
    color: colors.text.primary,
    flex: 1,
  },
  taskTitleDone: {
    color: colors.status.success.text,
    textDecorationLine: 'line-through',
  },
  taskStatusPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  statusDonePill: {
    backgroundColor: colors.background.surface,
  },
  statusPendingPill: {
    backgroundColor: colors.secondary.soft,
  },
  taskStatusText: {
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  statusDoneText: {
    color: colors.status.success.text,
  },
  statusPendingText: {
    color: colors.secondary.dark,
  },

  footer: {
    ...components.rowBetween,
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs + 2,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border.subtle,
  },
  footerLeft: {
    ...components.row,
    gap: spacing.sm,
  },
  footerRight: {
    ...components.row,
    gap: spacing.md,
  },
  assignButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.md,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
  },
  assignButtonText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  shareButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.md,
    backgroundColor: colors.background.subtle,
  },
  shareButtonText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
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
