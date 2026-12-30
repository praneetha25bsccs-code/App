import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  MOVING_DAY_CATEGORY_META,
  TASK_PRIORITY_META,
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

function getMemberInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

/**
 * Reusable card for a single moving-day task with completion checkbox,
 * category badge, priority pill, time slot, assigned member badge, and actions.
 */
export default function MovingDayTaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  const categoryMeta =
    MOVING_DAY_CATEGORY_META[task.category] || MOVING_DAY_CATEGORY_META.loading;
  const priorityMeta =
    TASK_PRIORITY_META[task.priority] || TASK_PRIORITY_META.medium;

  return (
    <TouchableOpacity
      style={[
        cardStyles.default,
        styles.card,
        task.isCompleted && styles.cardCompleted,
      ]}
      onPress={() => onToggleComplete?.(task.id)}
      activeOpacity={tokens.opacity.pressed}
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${categoryMeta.label}, ${priorityMeta.label} priority, assigned to ${task.assignedTo}, ${
        task.isCompleted ? 'completed' : 'pending'
      }`}
    >
      {/* Completion Checkbox */}
      <TouchableOpacity
        style={[
          styles.checkbox,
          task.isCompleted && styles.checkboxCompleted,
        ]}
        onPress={() => onToggleComplete?.(task.id)}
        hitSlop={tokens.hitSlop.md}
        activeOpacity={tokens.opacity.pressed}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
      >
        {task.isCompleted ? <Text style={styles.checkmark}>✓</Text> : null}
      </TouchableOpacity>

      {/* Body */}
      <View style={styles.content}>
        <View style={styles.badgesRow}>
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

          <View
            style={[
              styles.priorityBadge,
              {
                backgroundColor: priorityMeta.bg,
                borderColor: priorityMeta.border,
              },
            ]}
          >
            <Text style={[styles.priorityText, { color: priorityMeta.text }]}>
              {priorityMeta.label}
            </Text>
          </View>

          {task.timeSlot ? (
            <View style={styles.timeBadge}>
              <Text style={styles.timeText}>{task.timeSlot}</Text>
            </View>
          ) : null}
        </View>

        <Text
          style={[
            styles.title,
            task.isCompleted && styles.titleCompleted,
          ]}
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

        {/* Footer: Assignee + Edit/Delete */}
        <View style={styles.footer}>
          <View style={styles.memberPill}>
            <View style={styles.memberAvatar}>
              <Text style={styles.memberAvatarText}>
                {getMemberInitials(task.assignedTo)}
              </Text>
            </View>
            <Text style={styles.memberName} numberOfLines={1}>
              {task.assignedTo}
            </Text>
          </View>

          <View style={styles.actionsGroup}>
            <TouchableOpacity
              onPress={() => onEdit?.(task)}
              hitSlop={tokens.hitSlop.sm}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${task.title}`}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onDelete?.(task)}
              hitSlop={tokens.hitSlop.sm}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${task.title}`}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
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
    opacity: 0.9,
  },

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
  checkmark: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: typography.weights.bold,
    lineHeight: 16,
  },

  content: {
    flex: 1,
    gap: spacing.xs + 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  categoryBadge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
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
  priorityBadge: {
    ...components.badge.base,
    borderWidth: borderWidth.thin,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  priorityText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  timeBadge: {
    ...components.badge.base,
    backgroundColor: colors.background.subtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  timeText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },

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
  },
  descriptionCompleted: {
    color: colors.text.tertiary,
  },

  footer: {
    ...components.rowBetween,
    gap: spacing.sm,
    paddingTop: spacing.xs + 2,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border.subtle,
    marginTop: 2,
  },
  memberPill: {
    ...components.row,
    gap: spacing.xs + 2,
    paddingRight: spacing.sm + 2,
    paddingVertical: 2,
    paddingLeft: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.background.canvas,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    maxWidth: '65%',
  },
  memberAvatar: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.primary.dark,
  },
  memberName: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  actionsGroup: {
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
