import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  DashboardCard,
  ProgressBar,
  TimelineTaskCard,
} from '../components';
import { useTasks } from '../context/TasksContext';
import {
  filterTasksByCategory,
  sortTasksByDueDate,
  TASK_CATEGORIES,
  TASK_CATEGORY_META,
  VALID_TASK_CATEGORIES,
} from '../models';
import { ROUTES } from '../navigation/routes';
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

const FILTER_OPTIONS = [
  { key: 'all', label: 'All' },
  {
    key: TASK_CATEGORIES.PRE_MOVE,
    label: TASK_CATEGORY_META[TASK_CATEGORIES.PRE_MOVE].label,
  },
  {
    key: TASK_CATEGORIES.MOVING_DAY,
    label: TASK_CATEGORY_META[TASK_CATEGORIES.MOVING_DAY].label,
  },
  {
    key: TASK_CATEGORIES.POST_MOVE,
    label: TASK_CATEGORY_META[TASK_CATEGORIES.POST_MOVE].label,
  },
];

/**
 * TimelineScreen
 *
 * Organized FlatList relocation checklist showing category labels, due dates,
 * interactive completion indicators, phase filtering, and live progress display.
 */
export default function TimelineScreen({
  navigation = null,
  onAddTask = null,
  onTaskPress = null,
  onBack = null,
}) {
  const {
    tasks,
    summary,
    isLoading,
    storageError,
    clearStorageError,
    toggleComplete,
    deleteTask,
  } = useTasks();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [hideCompleted, setHideCompleted] = useState(false);

  const handleAddTaskPress = () => {
    if (onAddTask) {
      onAddTask();
      return;
    }
    if (navigation?.navigate) {
      navigation.navigate(ROUTES.ADD_TASK, {
        defaultCategory:
          selectedCategory === 'all' ? TASK_CATEGORIES.PRE_MOVE : selectedCategory,
      });
    }
  };

  const handleEditTask = (task) => {
    if (onTaskPress) {
      onTaskPress(task);
      return;
    }
    if (navigation?.navigate) {
      navigation.navigate(ROUTES.ADD_TASK, {
        taskId: task.id,
        mode: 'edit',
      });
    }
  };

  const handleConfirmDelete = (task) => {
    Alert.alert(
      'Delete task?',
      `Remove "${task.title}" from your moving timeline?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTask(task.id),
        },
      ]
    );
  };

  const visibleTasks = useMemo(() => {
    const filteredByCategory = filterTasksByCategory(tasks, selectedCategory);
    const filtered = hideCompleted
      ? filteredByCategory.filter((task) => !task.isCompleted)
      : filteredByCategory;
    return sortTasksByDueDate(filtered);
  }, [tasks, selectedCategory, hideCompleted]);

  const handleToggleTask = (taskId) => {
    toggleComplete(taskId);
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const canShowBack = Boolean(onBack || navigation?.canGoBack?.());

  const getCountForFilter = (key) => {
    if (key === 'all') return summary.total;
    return summary.byCategory[key]?.total ?? 0;
  };

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Top Nav Bar */}
      <View style={styles.topBar}>
        {canShowBack ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backText}>Dashboard</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={[
              styles.toggleCompletedPill,
              hideCompleted && styles.toggleCompletedPillActive,
            ]}
            onPress={() => setHideCompleted((prev) => !prev)}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel={
              hideCompleted ? 'Show completed tasks' : 'Hide completed tasks'
            }
          >
            <Text
              style={[
                styles.toggleCompletedText,
                hideCompleted && styles.toggleCompletedTextActive,
              ]}
            >
              {hideCompleted ? 'Showing pending' : 'Hide done'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addTaskPill}
            onPress={handleAddTaskPress}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Add new moving task"
          >
            <Text style={styles.addTaskPillText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>MOVING TIMELINE</Text>
        <Text style={styles.title}>Relocation checklist</Text>
        <Text style={styles.subtitle}>
          Stay on pace across pre-move prep, moving day, and settling in.
        </Text>
      </View>

      {/* Non-blocking Storage Notice */}
      {storageError ? (
        <View style={styles.storageBanner} accessibilityLiveRegion="polite">
          <Text style={styles.storageBannerText}>{storageError}</Text>
          <TouchableOpacity
            onPress={clearStorageError}
            hitSlop={tokens.hitSlop.sm}
            accessibilityRole="button"
            accessibilityLabel="Dismiss storage warning"
          >
            <Text style={styles.storageDismissText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Progress Display Card */}
      <DashboardCard
        variant="elevated"
        overline="OVERALL PROGRESS"
        title={`${summary.completed} of ${summary.total} tasks complete`}
        subtitle={
          summary.pending === 0
            ? 'Every relocation task is complete — welcome home!'
            : `${summary.pending} ${summary.pending === 1 ? 'task' : 'tasks'} remaining`
        }
        rightElement={
          <View style={styles.percentPill}>
            <Text style={styles.percentPillText}>{summary.percentage}%</Text>
          </View>
        }
      >
        <ProgressBar
          progress={summary.percentage}
          height={10}
          fillColor={
            summary.percentage === 100
              ? colors.status.success.main
              : colors.primary.main
          }
          accessibilityLabel={`Overall checklist progress ${summary.percentage} percent`}
        />

        {/* Per-Category Breakdown */}
        <View style={styles.phaseBreakdownRow}>
          {VALID_TASK_CATEGORIES.map((categoryKey) => {
            const meta = TASK_CATEGORY_META[categoryKey];
            const stats = summary.byCategory[categoryKey];
            return (
              <View
                key={categoryKey}
                style={[
                  styles.phaseStatPill,
                  { backgroundColor: meta.bg, borderColor: meta.border },
                ]}
              >
                <Text style={[styles.phaseStatLabel, { color: meta.text }]}>
                  {meta.shortLabel}
                </Text>
                <Text style={[styles.phaseStatValue, { color: meta.text }]}>
                  {stats.completed}/{stats.total}
                </Text>
              </View>
            );
          })}
        </View>
      </DashboardCard>

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = selectedCategory === option.key;
          const count = getCountForFilter(option.key);
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                components.chip.base,
                styles.filterChip,
                isActive && components.chip.active,
              ]}
              onPress={() => setSelectedCategory(option.key)}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filter by ${option.label}, ${count} tasks`}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isActive && styles.filterChipTextActive,
                ]}
              >
                {option.label}
              </Text>
              <View
                style={[
                  styles.filterCountBadge,
                  isActive && styles.filterCountBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterCountText,
                    isActive && styles.filterCountTextActive,
                  ]}
                >
                  {count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* List Count Header */}
      <View style={styles.listSectionHeader}>
        <Text style={styles.listSectionTitle}>
          {selectedCategory === 'all'
            ? 'All tasks'
            : TASK_CATEGORY_META[selectedCategory]?.label || 'Tasks'}
        </Text>
        <Text style={styles.listSectionCount}>
          {visibleTasks.length}{' '}
          {visibleTasks.length === 1 ? 'item' : 'items'}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>
        {hideCompleted ? 'All caught up!' : 'No tasks in this phase'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {hideCompleted
          ? 'Every task matching your current filter is marked complete.'
          : 'Try selecting another category to view your relocation tasks.'}
      </Text>
      {hideCompleted ? (
        <TouchableOpacity
          style={styles.emptyActionButton}
          onPress={() => setHideCompleted(false)}
          activeOpacity={tokens.opacity.pressed}
          accessibilityRole="button"
          accessibilityLabel="Show completed tasks"
        >
          <Text style={styles.emptyActionText}>Show completed tasks</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={components.screen}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.background.canvas}
        />
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={colors.primary.main} />
          <Text style={styles.loadingText}>Loading your moving tasks…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <FlatList
        data={visibleTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TimelineTaskCard
            task={item}
            onToggleComplete={handleToggleTask}
            onPress={handleEditTask}
            onDelete={handleConfirmDelete}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
    maxWidth: layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  listHeader: {
    gap: spacing.lg,
    marginBottom: spacing.md,
  },

  // Top Bar
  topBar: {
    ...components.rowBetween,
    gap: spacing.md,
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
  toggleCompletedPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.background.surface,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    ...shadows.xs,
  },
  toggleCompletedPillActive: {
    backgroundColor: colors.primary.soft,
    borderColor: colors.primary.main,
  },
  toggleCompletedText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  toggleCompletedTextActive: {
    color: colors.primary.dark,
  },
  topBarActions: {
    ...components.row,
    gap: spacing.sm,
  },
  addTaskPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.main,
    ...shadows.xs,
  },
  addTaskPillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
  },

  // Heading
  headingSection: {
    gap: spacing.xs,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  title: {
    ...typography.styles.h1,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.text.secondary,
  },

  // Progress Breakdown
  storageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.status.warning.soft,
    borderColor: colors.status.warning.border,
    borderWidth: borderWidth.thin,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  storageBannerText: {
    ...typography.styles.caption,
    color: colors.status.warning.text,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  storageDismissText: {
    ...typography.styles.caption,
    color: colors.status.warning.text,
    fontWeight: typography.weights.bold,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  loadingText: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
  percentPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  percentPillText: {
    ...typography.styles.label,
    color: colors.primary.dark,
  },
  phaseBreakdownRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  phaseStatPill: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 2,
  },
  phaseStatLabel: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.medium,
  },
  phaseStatValue: {
    ...typography.styles.label,
    fontWeight: typography.weights.bold,
  },

  // Filters
  filterRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs + 2,
  },
  filterChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.primary.dark,
  },
  filterCountBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.background.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountBadgeActive: {
    backgroundColor: colors.primary.main,
  },
  filterCountText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.text.secondary,
  },
  filterCountTextActive: {
    color: colors.primary.contrast,
  },

  // Section Header
  listSectionHeader: {
    ...components.rowBetween,
    marginBottom: -spacing.xs,
  },
  listSectionTitle: {
    ...typography.styles.h3,
  },
  listSectionCount: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },

  // FlatList Spacing
  separator: {
    height: spacing.md,
  },

  // Empty State
  emptyCard: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.lg,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  emptyTitle: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  emptySubtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  emptyActionButton: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  emptyActionText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
});
