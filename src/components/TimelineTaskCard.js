import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  TASK_CATEGORY_META,
  TASK_PRIORITY_META,
  isTaskOverdue,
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
 * Reusable timeline checklist card for a single MovingTask.
 * Shows completion indicator, category label, title, description,
 * formatted due date, and overdue/done status badge.
 */
export default function TimelineTaskCard({
  task,
  onToggleComplete,
  onPress = null,
  onDelete = null,
}) {
  const categoryMeta =
    TASK_CATEGORY_META[task.category] || TASK_CATEGORY_META['pre-move'];
  const priorityMeta =
    TASK_PRIORITY_META[task.priority] || TASK_PRIORITY_META.medium;
  const overdue = isTaskOverdue(task);
  const formattedDue = formatMoveDate(task.dueDate);

  return (
    <TouchableOpacity
      style={[
        cardStyles.default,
        styles.card,
        task.isCompleted && styles.cardCompleted,
        overdue && styles.cardOverdue,
      ]}
      onPress={() => (onPress ? onPress(task) : onToggleComplete?.(task.id))}
      activeOpacity={tokens.opacity.pressed}
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${categoryMeta.label}, due ${formattedDue}, ${
        task.isCompleted ? 'completed' : overdue ? 'overdue' : 'pending'
      }`}
    >
      {/* Completion Indicator */}
      <TouchableOpacity
        style={[
          styles.checkbox,
          task.isCompleted && styles.checkboxCompleted,
          overdue && styles.checkboxOverdue,
        ]}
        onPress={() => onToggleComplete?.(task.id)}
        hitSlop={tokens.hitSlop.md}
        activeOpacity={tokens.opacity.pressed}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        accessibilityLabel={`Mark ${task.title} as ${
          task.isCompleted ? 'incomplete' : 'complete'
        }`}
      >
        {task.isCompleted ? <Text style={styles.checkmark}>✓</Text> : null}
      </TouchableOpacity>

      {/* Task Body */}
      <View style={styles.content}>
        {/* Category Label + Priority + Status Pill */}
        <View style={styles.metaRow}>
          <View style={styles.badgeGroup}>
            <View
              style={[
                styles.categoryBadge,
                {
                  backgroundColor: categoryMeta.bg,
                  borderColor: categoryMeta.border,
                },
              ]}
            >
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: categoryMeta.accent },
                ]}
              />
              <Text
                style={[styles.categoryLabel, { color: categoryMeta.text }]}
              >
                {categoryMeta.label}
              </Text>
            </View>

            <View
              style={[
                styles.priorityBadge,
                {
                  backgroundColor: priorityMeta.bg,
                  borderColor: priorityMeta.border,
                },
              ]}
            >
              <Text
                style={[styles.priorityLabel, { color: priorityMeta.text }]}
              >
                {priorityMeta.label}
              </Text>
            </View>
          </View>

          {task.isCompleted ? (
            <View style={styles.doneBadge}>
              <Text style={styles.doneBadgeText}>Done</Text>
            </View>
          ) : overdue ? (
            <View style={styles.overdueBadge}>
              <Text style={styles.overdueBadgeText}>Overdue</Text>
            </View>
          ) : null}
        </View>

        {/* Title & Description */}
        <Text
          style={[
            styles.title,
            task.isCompleted && styles.titleCompleted,
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        {task.description ? (
          <Text
            style={[
              styles.description,
              task.isCompleted && styles.descriptionCompleted,
            ]}
            numberOfLines={2}
          >
            {task.description}
          </Text>
        ) : null}

        {/* Due Date Footer + Edit / Delete Actions */}
        <View style={styles.footerRow}>
          <Text
            style={[
              styles.dueDate,
              overdue && styles.dueDateOverdue,
              task.isCompleted && styles.dueDateCompleted,
            ]}
          >
            Due {formattedDue}
          </Text>

          <View style={styles.footerActions}>
            {onPress ? (
              <TouchableOpacity
                onPress={() => onPress(task)}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${task.title}`}
              >
                <Text style={styles.editActionText}>Edit</Text>
              </TouchableOpacity>
            ) : null}

            {onDelete ? (
              <TouchableOpacity
                onPress={() => onDelete(task)}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${task.title}`}
              >
                <Text style={styles.deleteActionText}>Delete</Text>
              </TouchableOpacity>
            ) : null}

            {!onPress && !onDelete ? (
              <Text style={styles.actionHint}>
                {task.isCompleted ? 'Tap to reopen' : 'Tap to complete'}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.base,
  },
  cardCompleted: {
    backgroundColor: colors.background.elevated,
    borderColor: colors.status.success.border,
    opacity: 0.92,
  },
  cardOverdue: {
    borderColor: colors.status.error.border,
  },

  // Checkbox
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 2,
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
  checkboxOverdue: {
    borderColor: colors.status.error.main,
  },
  checkmark: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: typography.weights.bold,
    lineHeight: 16,
  },

  // Body
  content: {
    flex: 1,
    gap: spacing.xs + 2,
  },
  metaRow: {
    ...components.rowBetween,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  badgeGroup: {
    ...components.row,
    gap: spacing.xs + 2,
    flexWrap: 'wrap',
  },
  priorityBadge: {
    ...components.badge.base,
    borderWidth: borderWidth.thin,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
  },
  priorityLabel: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  categoryBadge: {
    ...components.badge.base,
    borderWidth: borderWidth.thin,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  categoryLabel: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  doneBadge: {
    ...components.badge.base,
    backgroundColor: colors.status.success.soft,
    paddingHorizontal: spacing.sm,
  },
  doneBadgeText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    color: colors.status.success.text,
  },
  overdueBadge: {
    ...components.badge.base,
    backgroundColor: colors.status.error.soft,
    paddingHorizontal: spacing.sm,
  },
  overdueBadgeText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    color: colors.status.error.text,
  },

  // Copy
  title: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  titleCompleted: {
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  description: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
    lineHeight: 19,
  },
  descriptionCompleted: {
    color: colors.text.tertiary,
  },

  // Footer
  footerRow: {
    ...components.rowBetween,
    marginTop: spacing.xxs,
    gap: spacing.sm,
  },
  dueDate: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  dueDateOverdue: {
    color: colors.status.error.text,
    fontWeight: typography.weights.semibold,
  },
  dueDateCompleted: {
    color: colors.text.tertiary,
  },
  actionHint: {
    ...typography.styles.caption,
    fontSize: 11,
    color: colors.text.tertiary,
  },
  footerActions: {
    ...components.row,
    gap: spacing.md,
  },
  editActionText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.main,
  },
  deleteActionText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.status.error.text,
  },
});
