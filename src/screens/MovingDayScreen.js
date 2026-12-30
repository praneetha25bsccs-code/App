import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AppButton,
  AppInput,
  DashboardCard,
  MovingDayTaskCard,
  ProgressBar,
} from '../components';
import {
  createMovingDayTask,
  DEFAULT_MOVING_MEMBERS,
  getMovingDaySummary,
  MOVING_DAY_CATEGORIES,
  MOVING_DAY_CATEGORY_META,
  SAMPLE_MOVING_DAY_TASKS,
  sortMovingDayTasks,
  TASK_PRIORITIES,
  TASK_PRIORITY_META,
  toggleMovingDayTaskComplete,
  updateMovingDayTask,
  VALID_MOVING_DAY_CATEGORIES,
  VALID_TASK_PRIORITIES,
  validateMovingDayTaskInput,
} from '../models';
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

/**
 * MovingDayScreen
 *
 * Dedicated moving-day coordination checklist covering loading, transportation,
 * movers, key collection, cleaning, and final inspection with priorities,
 * assigned members, completion tracking, and live readiness progress.
 */
export default function MovingDayScreen({
  navigation = null,
  initialTasks = SAMPLE_MOVING_DAY_TASKS,
  onBack = null,
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMember, setSelectedMember] = useState('all');
  const [hideCompleted, setHideCompleted] = useState(false);

  // Add / Edit Modal State
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftCategory, setDraftCategory] = useState(MOVING_DAY_CATEGORIES.LOADING);
  const [draftPriority, setDraftPriority] = useState(TASK_PRIORITIES.HIGH);
  const [draftMember, setDraftMember] = useState('Alex');
  const [draftTimeSlot, setDraftTimeSlot] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const summary = useMemo(() => getMovingDaySummary(tasks), [tasks]);

  const membersList = useMemo(() => {
    const names = new Set(DEFAULT_MOVING_MEMBERS);
    for (const task of tasks) {
      if (task.assignedTo) names.add(task.assignedTo);
    }
    return Array.from(names);
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (selectedCategory !== 'all' && task.category !== selectedCategory) {
        return false;
      }
      if (selectedMember !== 'all' && task.assignedTo !== selectedMember) {
        return false;
      }
      if (hideCompleted && task.isCompleted) {
        return false;
      }
      return true;
    });
    return sortMovingDayTasks(filtered);
  }, [tasks, selectedCategory, selectedMember, hideCompleted]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const openAddModal = () => {
    setEditingTask(null);
    setDraftTitle('');
    setDraftDescription('');
    setDraftCategory(
      selectedCategory === 'all'
        ? MOVING_DAY_CATEGORIES.LOADING
        : selectedCategory
    );
    setDraftPriority(TASK_PRIORITIES.HIGH);
    setDraftMember(selectedMember === 'all' ? 'Alex' : selectedMember);
    setDraftTimeSlot('');
    setFormErrors({});
    setIsModalVisible(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setDraftTitle(task.title);
    setDraftDescription(task.description || '');
    setDraftCategory(task.category);
    setDraftPriority(task.priority);
    setDraftMember(task.assignedTo);
    setDraftTimeSlot(task.timeSlot || '');
    setFormErrors({});
    setIsModalVisible(true);
  };

  const handleSaveTask = () => {
    const payload = {
      title: draftTitle,
      description: draftDescription,
      category: draftCategory,
      priority: draftPriority,
      assignedTo: draftMember,
      timeSlot: draftTimeSlot,
    };

    const validation = validateMovingDayTaskInput(payload);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      if (editingTask) {
        setTasks((prev) =>
          prev.map((item) =>
            item.id === editingTask.id
              ? updateMovingDayTask(item, payload)
              : item
          )
        );
      } else {
        const nextTask = createMovingDayTask(payload);
        setTasks((prev) => [nextTask, ...prev]);
      }
      setIsModalVisible(false);
      setEditingTask(null);
    } catch (err) {
      setFormErrors({ title: err?.message || 'Unable to save task.' });
    }
  };

  const handleToggleComplete = (taskId) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === taskId ? toggleMovingDayTaskComplete(item) : item
      )
    );
  };

  const handleConfirmDelete = (task) => {
    Alert.alert(
      'Delete task?',
      `Remove "${task.title}" from your moving-day checklist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setTasks((prev) => prev.filter((item) => item.id !== task.id));
            if (editingTask?.id === task.id) {
              setIsModalVisible(false);
              setEditingTask(null);
            }
          },
        },
      ]
    );
  };

  const getCategoryCount = (key) => {
    if (key === 'all') return tasks.length;
    return summary.byCategory[key]?.total ?? 0;
  };

  const canShowBack = Boolean(onBack || navigation?.canGoBack?.());

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Top Bar */}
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

        <View style={styles.topActions}>
          <TouchableOpacity
            style={[
              styles.hideDonePill,
              hideCompleted && styles.hideDonePillActive,
            ]}
            onPress={() => setHideCompleted((prev) => !prev)}
            activeOpacity={tokens.opacity.pressed}
          >
            <Text
              style={[
                styles.hideDoneText,
                hideCompleted && styles.hideDoneTextActive,
              ]}
            >
              {hideCompleted ? 'Pending only' : 'Hide done'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addPill}
            onPress={openAddModal}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Add moving day task"
          >
            <Text style={styles.addPillText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>MOVING DAY RUNSHEET</Text>
        <Text style={styles.title}>Moving-day checklist</Text>
        <Text style={styles.subtitle}>
          Coordinate loading, transport, movers, keys, cleaning, and final
          inspection across your team.
        </Text>
      </View>

      {/* Progress & Stats Card */}
      <DashboardCard
        variant="elevated"
        overline="DAY-OF PROGRESS"
        title={`${summary.completed} of ${summary.total} tasks complete`}
        subtitle={
          summary.remaining === 0
            ? 'Moving day complete — enjoy your new home!'
            : `${summary.highPriorityRemaining} high-priority ${
                summary.highPriorityRemaining === 1 ? 'task' : 'tasks'
              } remaining`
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
          accessibilityLabel={`Moving day progress ${summary.percentage} percent`}
        />

        <View style={styles.statsRow}>
          <View style={[styles.statTile, { backgroundColor: colors.status.success.soft }]}>
            <Text style={[styles.statValue, { color: colors.status.success.text }]}>
              {summary.completed}
            </Text>
            <Text style={[styles.statLabel, { color: colors.status.success.text }]}>
              Completed
            </Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.secondary.soft }]}>
            <Text style={[styles.statValue, { color: colors.secondary.dark }]}>
              {summary.remaining}
            </Text>
            <Text style={[styles.statLabel, { color: colors.secondary.dark }]}>
              Remaining
            </Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.status.error.soft }]}>
            <Text style={[styles.statValue, { color: colors.status.error.text }]}>
              {summary.highPriorityRemaining}
            </Text>
            <Text style={[styles.statLabel, { color: colors.status.error.text }]}>
              High priority
            </Text>
          </View>
        </View>
      </DashboardCard>

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <TouchableOpacity
          style={[
            components.chip.base,
            styles.filterChip,
            selectedCategory === 'all' && components.chip.active,
          ]}
          onPress={() => setSelectedCategory('all')}
          activeOpacity={tokens.opacity.pressed}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedCategory === 'all' && styles.filterChipTextActive,
            ]}
          >
            All ({getCategoryCount('all')})
          </Text>
        </TouchableOpacity>

        {VALID_MOVING_DAY_CATEGORIES.map((catKey) => {
          const meta = MOVING_DAY_CATEGORY_META[catKey];
          const isActive = selectedCategory === catKey;
          return (
            <TouchableOpacity
              key={catKey}
              style={[
                components.chip.base,
                styles.filterChip,
                isActive && {
                  backgroundColor: meta.bg,
                  borderColor: meta.dot,
                },
              ]}
              onPress={() => setSelectedCategory(catKey)}
              activeOpacity={tokens.opacity.pressed}
            >
              <View style={[styles.filterDot, { backgroundColor: meta.dot }]} />
              <Text
                style={[
                  styles.filterChipText,
                  isActive && {
                    color: meta.text,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                {meta.shortLabel} ({getCategoryCount(catKey)})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Team Member Filter Row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.memberRow}
      >
        <TouchableOpacity
          style={[
            styles.memberFilterChip,
            selectedMember === 'all' && styles.memberFilterChipActive,
          ]}
          onPress={() => setSelectedMember('all')}
        >
          <Text
            style={[
              styles.memberFilterText,
              selectedMember === 'all' && styles.memberFilterTextActive,
            ]}
          >
            Everyone
          </Text>
        </TouchableOpacity>

        {membersList.map((member) => {
          const isActive = selectedMember === member;
          return (
            <TouchableOpacity
              key={member}
              style={[
                styles.memberFilterChip,
                isActive && styles.memberFilterChipActive,
              ]}
              onPress={() => setSelectedMember(member)}
            >
              <Text
                style={[
                  styles.memberFilterText,
                  isActive && styles.memberFilterTextActive,
                ]}
              >
                {member}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>
          {selectedCategory === 'all'
            ? 'All day-of tasks'
            : MOVING_DAY_CATEGORY_META[selectedCategory]?.label}
        </Text>
        <Text style={styles.sectionCount}>
          {visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>No matching tasks</Text>
      <Text style={styles.emptySubtitle}>
        Try clearing your filters or tap &quot;+ Add&quot; to assign a new
        moving-day task.
      </Text>
      {(selectedCategory !== 'all' || selectedMember !== 'all' || hideCompleted) ? (
        <TouchableOpacity
          style={styles.emptyResetButton}
          onPress={() => {
            setSelectedCategory('all');
            setSelectedMember('all');
            setHideCompleted(false);
          }}
        >
          <Text style={styles.emptyResetText}>Reset filters</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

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
          <MovingDayTaskCard
            task={item}
            onToggleComplete={handleToggleComplete}
            onEdit={openEditModal}
            onDelete={handleConfirmDelete}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Add / Edit Task Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setIsModalVisible(false)}
        >
          <Pressable
            style={styles.sheetCard}
            onPress={(event) => event.stopPropagation()}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetContent}
            >
              <Text style={styles.modalOverline}>
                {editingTask ? 'EDIT MOVING-DAY TASK' : 'NEW MOVING-DAY TASK'}
              </Text>
              <Text style={styles.modalTitle}>
                {editingTask ? 'Update task' : 'Add day-of task'}
              </Text>

              <AppInput
                label="Task title *"
                value={draftTitle}
                onChangeText={(text) => {
                  setDraftTitle(text);
                  if (formErrors.title) {
                    setFormErrors((prev) => ({ ...prev, title: '' }));
                  }
                }}
                placeholder="e.g. Lock up old garage"
                error={formErrors.title}
              />

              <AppInput
                label="Description (optional)"
                value={draftDescription}
                onChangeText={setDraftDescription}
                placeholder="Notes, instructions, or checklist details"
                multiline
                numberOfLines={2}
                textAlignVertical="top"
                style={styles.multilineInput}
              />

              {/* Category */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Category *</Text>
                <View style={styles.chipWrap}>
                  {VALID_MOVING_DAY_CATEGORIES.map((catKey) => {
                    const meta = MOVING_DAY_CATEGORY_META[catKey];
                    const isActive = draftCategory === catKey;
                    return (
                      <TouchableOpacity
                        key={catKey}
                        style={[
                          styles.optionChip,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftCategory(catKey)}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && {
                              color: meta.text,
                              fontWeight: typography.weights.bold,
                            },
                          ]}
                        >
                          {meta.shortLabel}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Priority */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Priority *</Text>
                <View style={styles.chipWrap}>
                  {VALID_TASK_PRIORITIES.map((prioKey) => {
                    const meta = TASK_PRIORITY_META[prioKey];
                    const isActive = draftPriority === prioKey;
                    return (
                      <TouchableOpacity
                        key={prioKey}
                        style={[
                          styles.optionChip,
                          styles.priorityChip,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.accent,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftPriority(prioKey)}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && {
                              color: meta.text,
                              fontWeight: typography.weights.bold,
                            },
                          ]}
                        >
                          {meta.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Assigned Member */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Assigned member *</Text>
                <View style={styles.chipWrap}>
                  {membersList.map((member) => {
                    const isActive = draftMember === member;
                    return (
                      <TouchableOpacity
                        key={`assign-${member}`}
                        style={[
                          styles.optionChip,
                          isActive && styles.optionChipActive,
                        ]}
                        onPress={() => {
                          setDraftMember(member);
                          if (formErrors.assignedTo) {
                            setFormErrors((prev) => ({
                              ...prev,
                              assignedTo: '',
                            }));
                          }
                        }}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && styles.optionChipTextActive,
                          ]}
                        >
                          {member}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <AppInput
                  value={draftMember}
                  onChangeText={(text) => {
                    setDraftMember(text);
                    if (formErrors.assignedTo) {
                      setFormErrors((prev) => ({ ...prev, assignedTo: '' }));
                    }
                  }}
                  placeholder="Or type a member name"
                  error={formErrors.assignedTo}
                />
              </View>

              <AppInput
                label="Time slot (optional)"
                value={draftTimeSlot}
                onChangeText={setDraftTimeSlot}
                placeholder="e.g. 09:30 AM"
                error={formErrors.timeSlot}
              />

              <View style={styles.modalActions}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => setIsModalVisible(false)}
                  style={styles.modalActionFlex}
                />
                <AppButton
                  title={editingTask ? 'Save Changes' : 'Save Task'}
                  fullWidth={false}
                  onPress={handleSaveTask}
                  style={styles.modalActionFlex}
                />
              </View>

              {editingTask ? (
                <AppButton
                  title="Delete Task"
                  variant="ghost"
                  onPress={() => handleConfirmDelete(editingTask)}
                  textStyle={styles.deleteModalText}
                />
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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
    gap: spacing.md + 2,
    marginBottom: spacing.md,
  },

  topBar: {
    ...components.rowBetween,
    gap: spacing.sm,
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
  topActions: {
    ...components.row,
    gap: spacing.sm,
  },
  hideDonePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.background.surface,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
  },
  hideDonePillActive: {
    backgroundColor: colors.primary.soft,
    borderColor: colors.primary.main,
  },
  hideDoneText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  hideDoneTextActive: {
    color: colors.primary.dark,
  },
  addPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.main,
    ...shadows.xs,
  },
  addPillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
  },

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
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statTile: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: 1,
  },
  statValue: {
    ...typography.styles.title,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.medium,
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
  filterDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  filterChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.primary.dark,
    fontWeight: typography.weights.semibold,
  },

  memberRow: {
    gap: spacing.xs + 2,
  },
  memberFilterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.background.subtle,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
  },
  memberFilterChipActive: {
    backgroundColor: colors.primary.main,
    borderColor: colors.primary.main,
  },
  memberFilterText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  memberFilterTextActive: {
    color: colors.primary.contrast,
  },

  sectionTitleRow: {
    ...components.rowBetween,
    marginBottom: -spacing.xs,
  },
  sectionTitle: {
    ...typography.styles.h3,
    color: colors.text.primary,
  },
  sectionCount: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  separator: {
    height: spacing.md,
  },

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
  emptyResetButton: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  emptyResetText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },

  // Modal
  sheetBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: colors.background.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    maxHeight: '92%',
    ...shadows.lg,
  },
  sheetContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.base,
  },
  modalOverline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  modalTitle: {
    ...typography.styles.h2,
    marginTop: -spacing.xs,
  },
  multilineInput: {
    minHeight: 70,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  fieldLabel: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  priorityChip: {
    flex: 1,
    alignItems: 'center',
    minWidth: 82,
  },
  optionChipActive: {
    backgroundColor: colors.primary.soft,
    borderColor: colors.primary.main,
    borderWidth: borderWidth.medium,
  },
  optionChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  optionChipTextActive: {
    color: colors.primary.dark,
    fontWeight: typography.weights.bold,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  modalActionFlex: {
    flex: 1,
  },
  deleteModalText: {
    color: colors.status.error.text,
  },
});
